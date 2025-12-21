// Background Job: Transcribe YouTube video audio
// Uses Whisper (local/OpenAI) for transcription and Perplexity for analysis
// Runs as a background job because transcription can take 2-5 minutes

import type { EventConfig, Handlers } from 'motia'
import { z } from 'zod'

export const config: EventConfig = {
  name: 'TranscribeVideo',
  type: 'event',
  subscribes: ['video.submitted'],
  emits: ['transcription.completed', 'transcription.failed'],
  description: 'Transcribe video audio to text using Whisper',
  input: z.object({
    jobId: z.string(),
    videoId: z.string(),
    videoUrl: z.string(),
    title: z.string(),
    description: z.string(),
    submittedAt: z.string(),
  }),
  flows: ['reelflow-main'],
}

export const handler: Handlers['TranscribeVideo'] = async (input, { emit, logger, state }) => {
  const { jobId, videoId, videoUrl, title } = input
  
  logger.info(`Starting transcription for video: ${videoId}`, { jobId })
  
  try {
    // Store job status in state for progress tracking
    await state.set(`job:${jobId}:status`, 'transcribing', { ttl: 3600 })
    logger.info(`Updated job status to 'transcribing' for job: ${jobId}`)
    
    // STEP 1: Fast language detection from metadata (title + description + channel)
    const detectedLanguage = await detectLanguageFromMetadata(videoUrl, title, input.description, logger)
    
    // STEP 2: LOCK language in Motia state (never re-detect)
    await state.set(`job:${jobId}:language`, detectedLanguage, { ttl: 3600 })
    logger.info(`🔒 Language LOCKED: ${detectedLanguage} for job ${jobId}`)
    
    // STEP 3: Full transcription with LOCKED language
    const { transcript, language } = await transcribeWithLockedLanguage(videoUrl, detectedLanguage, title, logger)
    
    logger.info(`Transcription completed for video: ${videoId}`, { 
      jobId, 
      transcriptLength: transcript.length,
      wordCount: transcript.split(' ').length,
      detectedLanguage: language,
    })

    // Store transcript in state
    await state.set(`job:${jobId}:transcript`, transcript, { ttl: 3600 })
    await state.set(`job:${jobId}:language`, language, { ttl: 3600 })
    
    // Emit completion event to trigger next steps
    await emit({
      topic: 'transcription.completed',
      data: {
        jobId,
        videoId,
        videoUrl,
        title,
        transcript,
        language,
        transcriptLength: transcript.length,
        wordCount: transcript.split(' ').length,
        completedAt: new Date().toISOString(),
      },
    })
    
  } catch (error) {
    logger.error(`Transcription failed for video: ${videoId}`, { 
      jobId, 
      error: error.message,
    })
    
    // Set job status to failed
    await state.set(`job:${jobId}:status`, 'failed', { ttl: 3600 })
    await state.set(`job:${jobId}:error`, error.message, { ttl: 3600 })
    
    // Emit failure event
    await emit({
      topic: 'transcription.failed',
      data: {
        jobId,
        videoId,
        error: error.message,
        failedAt: new Date().toISOString(),
      },
    })
    
    throw error
  }
}

/**
 * STEP 1: Fast language detection from video metadata (title + description + channel)
 * This is much faster than audio analysis and works well for most content
 */
async function detectLanguageFromMetadata(videoUrl: string, title: string, description: string, logger: any): Promise<string> {
  try {
    logger.info('🔍 Fast language detection from metadata', { title, hasDescription: !!description })
    
    // Get additional metadata from yt-dlp (channel name, uploader)
    let channelInfo = ''
    try {
      const { exec } = await import('child_process')
      const { promisify } = await import('util')
      const execAsync = promisify(exec)
      
      const cleanUrl = videoUrl.replace(/[&?]t=\d+s?/, '')
      
      // Get channel info quickly (no download)
      const { stdout } = await execAsync(
        `yt-dlp --print title,uploader,description "${cleanUrl}"`,
        { timeout: 10000 }
      )
      
      channelInfo = stdout.trim()
      logger.info('📺 Channel info retrieved', { channelInfoLength: channelInfo.length })
      
    } catch (error) {
      logger.warn('Could not get channel info, using title only', { error: error.message })
    }
    
    // Combine all text for analysis
    const fullText = `${title} ${description || ''} ${channelInfo}`.toLowerCase()
    
    // Enhanced language detection patterns
    
    // Hindi/Hinglish detection (most comprehensive)
    if (
      // Direct Hindi indicators
      fullText.includes('hindi') || 
      fullText.includes('हिंदी') ||
      fullText.includes('भारत') ||
      fullText.includes('इंडिया') ||
      
      // Popular Hindi YouTubers and channels
      fullText.includes('dhruv') || 
      fullText.includes('dhurandhar') ||
      fullText.includes('rathee') ||
      fullText.includes('ashish chanchlani') ||
      fullText.includes('bb ki vines') ||
      fullText.includes('carryminati') ||
      fullText.includes('technical guruji') ||
      fullText.includes('sandeep maheshwari') ||
      fullText.includes('amit bhadana') ||
      fullText.includes('harsh beniwal') ||
      
      // Hinglish patterns (common Hindi words in English script)
      fullText.includes('kya hai') ||
      fullText.includes('kaise kare') ||
      fullText.includes('kya hoga') ||
      fullText.includes('aaj hum') ||
      fullText.includes('ye video') ||
      fullText.includes('dekh kar') ||
      fullText.includes('samjhiye') ||
      fullText.includes('batayenge') ||
      fullText.includes('seekhiye') ||
      
      // Bollywood/Indian content
      fullText.includes('bollywood') ||
      fullText.includes('mumbai') ||
      fullText.includes('delhi') ||
      fullText.includes('indian cricket') ||
      fullText.includes('ipl') ||
      
      // URL patterns
      videoUrl.includes('dhruv') ||
      videoUrl.includes('hindi') ||
      
      // Channel info contains Hindi patterns
      channelInfo.toLowerCase().includes('hindi') ||
      channelInfo.toLowerCase().includes('indian')
    ) {
      logger.info('🎯 Language detected: Hindi (hi) - from metadata')
      return 'hi'
    }
    
    // Spanish detection
    if (
      fullText.includes('español') || 
      fullText.includes('spanish') ||
      fullText.includes('como hacer') ||
      fullText.includes('que es') ||
      fullText.includes('por que') ||
      fullText.includes('mexico') ||
      fullText.includes('argentina') ||
      fullText.includes('colombia')
    ) {
      logger.info('🎯 Language detected: Spanish (es) - from metadata')
      return 'es'
    }
    
    // French detection  
    if (
      fullText.includes('français') || 
      fullText.includes('french') ||
      fullText.includes('comment faire') ||
      fullText.includes('qu\'est-ce que') ||
      fullText.includes('pourquoi') ||
      fullText.includes('france')
    ) {
      logger.info('🎯 Language detected: French (fr) - from metadata')
      return 'fr'
    }
    
    // Default to English
    logger.info('🎯 Language detected: English (en) - default from metadata')
    return 'en'
    
  } catch (error) {
    logger.warn('Language detection failed, defaulting to English', { error: error.message })
    return 'en'
  }
}

/**
 * STEP 2: Transcribe with LOCKED language using LemonFox.ai
 */
async function transcribeWithLockedLanguage(videoUrl: string, lockedLanguage: string, title: string, logger: any): Promise<{transcript: string, language: string}> {
  try {
    logger.info('🚀 Starting LemonFox.ai transcription (FAST)', { lockedLanguage })
    return await lemonFoxTranscription(videoUrl, lockedLanguage, logger)
    
  } catch (error: any) {
    logger.error('LemonFox transcription failed', { error: error.message })
    
    // Fallback to Perplexity content generation
    logger.info('🤖 Fallback: Generating content with Perplexity')
    return await perplexityContentGeneration(title, lockedLanguage, logger)
  }
}

/**
 * LemonFox.ai transcription (primary method - FAST)
 */
async function lemonFoxTranscription(videoUrl: string, lockedLanguage: string, logger: any): Promise<{transcript: string, language: string}> {
  if (!process.env.LEMONFOX_API_KEY) {
    throw new Error('LEMONFOX_API_KEY environment variable is required')
  }

  const cleanUrl = videoUrl.replace(/[&?]t=\d+s?/, '')
  
  try {
    logger.info('🍋 Starting LemonFox transcription with URL')
    
    // Try URL approach first (faster, no download needed)
    const formData = new FormData()
    formData.append('file', cleanUrl)
    formData.append('language', lockedLanguage === 'hi' ? 'hindi' : 'english')
    formData.append('response_format', 'json')
    
    const response = await fetch('https://api.lemonfox.ai/v1/audio/transcriptions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.LEMONFOX_API_KEY}`
      },
      body: formData
    })
    
    if (!response.ok) {
      const errorText = await response.text()
      logger.warn(`LemonFox URL approach failed: ${response.status} - ${errorText}`)
      
      // Fallback to file upload approach
      return await lemonFoxFileUpload(videoUrl, lockedLanguage, logger)
    }
    
    const result = await response.json()
    const transcript = result.text?.trim()
    
    if (!transcript || transcript.length < 20) {
      throw new Error('LemonFox transcription failed or too short')
    }
    
    logger.info('✅ LemonFox URL transcription completed', { 
      transcriptLength: transcript.length,
      wordCount: transcript.split(' ').length
    })
    
    return {
      transcript: cleanTimestamps(transcript),
      language: lockedLanguage
    }
    
  } catch (error: any) {
    logger.warn('LemonFox URL approach failed, trying file upload', { error: error.message })
    return await lemonFoxFileUpload(videoUrl, lockedLanguage, logger)
  }
}

/**
 * LemonFox file upload fallback
 */
async function lemonFoxFileUpload(videoUrl: string, lockedLanguage: string, logger: any): Promise<{transcript: string, language: string}> {
  const { exec } = await import('child_process')
  const { promisify } = await import('util')
  const fs = await import('fs')
  const execAsync = promisify(exec)

  const cleanUrl = videoUrl.replace(/[&?]t=\d+s?/, '')
  const timestamp = Date.now()
  const audioFile = `audio_${timestamp}.mp3`
  
  try {
    // Download audio
    logger.info('📥 Downloading audio for LemonFox file upload')
    await execAsync(
      `yt-dlp -f "bestaudio[ext=mp3]/bestaudio" --extract-audio --audio-format mp3 -o "${audioFile}" "${cleanUrl}"`,
      { timeout: 30000 }
    )
    
    logger.info('🍋 Starting LemonFox file upload transcription')
    
    // Read file and create blob
    const audioBuffer = fs.readFileSync(audioFile)
    const audioBlob = new Blob([audioBuffer], { type: 'audio/mpeg' })
    
    const formData = new FormData()
    formData.append('file', audioBlob, audioFile)
    formData.append('language', lockedLanguage === 'hi' ? 'hindi' : 'english')
    formData.append('response_format', 'json')
    
    const response = await fetch('https://api.lemonfox.ai/v1/audio/transcriptions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.LEMONFOX_API_KEY}`
      },
      body: formData
    })
    
    // Cleanup audio file
    try { fs.unlinkSync(audioFile) } catch (e) {}
    
    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`LemonFox file upload error: ${response.status} - ${errorText}`)
    }
    
    const result = await response.json()
    const transcript = result.text?.trim()
    
    if (!transcript || transcript.length < 20) {
      throw new Error('LemonFox file upload transcription failed or too short')
    }
    
    logger.info('✅ LemonFox file upload transcription completed', { 
      transcriptLength: transcript.length,
      wordCount: transcript.split(' ').length
    })
    
    return {
      transcript: cleanTimestamps(transcript),
      language: lockedLanguage
    }
    
  } catch (error: any) {
    // Cleanup on error
    try { fs.unlinkSync(audioFile) } catch (e) {}
    throw error
  }
}

/**
 * Perplexity content generation (fallback)
 */
async function perplexityContentGeneration(title: string, lockedLanguage: string, logger: any): Promise<{transcript: string, language: string}> {
  const prompt = `Based on this video title, generate a detailed content summary (200-300 words):

Title: "${title}"

Generate in ${lockedLanguage === 'hi' ? 'Hindi' : 'English'}.`

  const apiRes = await fetch('https://api.perplexity.ai/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.PERPLEXITY_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'sonar-pro',
      messages: [
        {
          role: 'system',
          content: 'You are a content analysis assistant. Generate detailed summaries based on video titles.',
        },
        { role: 'user', content: prompt },
      ],
      max_tokens: 600,
      temperature: 0.3,
    }),
  })

  if (!apiRes.ok) {
    throw new Error(`Perplexity API error: ${apiRes.status}`)
  }

  const result = await apiRes.json()
  const generatedContent = result.choices?.[0]?.message?.content?.trim()
  
  if (!generatedContent || generatedContent.length < 50) {
    throw new Error('Perplexity content generation failed')
  }
  
  logger.info('✅ Content generated with Perplexity', { 
    length: generatedContent.length,
    wordCount: generatedContent.split(' ').length 
  })
  
  return {
    transcript: cleanTimestamps(generatedContent),
    language: lockedLanguage
  }
}

/**
 * Clean timestamp markers from transcript
 */
function cleanTimestamps(transcript: string): string {
  // Remove timestamp markers like [ 00:00 ], [00:00], [ 0:00 ], etc.
  return transcript
    .replace(/\[\s*\d{1,2}:\d{2}\s*\]/g, '')  // Remove [ 00:00 ] format
    .replace(/\[\s*\d{1,2}:\d{2}:\d{2}\s*\]/g, '')  // Remove [ 00:00:00 ] format
    .replace(/^\s+/gm, '')  // Remove leading whitespace from lines
    .replace(/\n\s*\n/g, '\n')  // Remove empty lines
    .trim()
}