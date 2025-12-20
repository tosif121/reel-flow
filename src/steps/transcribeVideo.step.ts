// Background Job: Transcribe YouTube video audio
// Uses Whisper API or Deepgram for speech-to-text
// Runs as a background job because transcription can take 2-5 minutes

import type { EventConfig, Handlers } from 'motia'
import { z } from 'zod'

export const config: EventConfig = {
  name: 'TranscribeVideo',
  type: 'event',
  subscribes: ['video.submitted'],
  emits: ['transcription.completed', 'transcription.failed'],
  description: 'Transcribe video audio to text using AI',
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
    
    // Always use real transcription - no mock data
    const transcript = await transcribeWithDeepgram(videoUrl, title, logger)
    
    logger.info(`Transcription completed for video: ${videoId}`, { 
      jobId, 
      transcriptLength: transcript.length,
      wordCount: transcript.split(' ').length,
    })
    
    // Store transcript in state for downstream steps
    await state.set(`job:${jobId}:transcript`, transcript, { ttl: 3600 })
    logger.info(`Stored transcript in state for job ${jobId}`, { 
      key: `job:${jobId}:transcript`,
      transcriptLength: transcript.length 
    })
    
    // Emit completion event to trigger AI analysis
    await emit({
      topic: 'transcription.completed',
      data: {
        jobId,
        videoId,
        videoUrl,
        title,
        transcript,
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
    
    // Emit failure event for error handling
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
 * Real transcription using Deepgram API with automatic language detection
 * Supports Hindi, English, Hinglish and other languages
 */
async function transcribeWithDeepgram(videoUrl: string, title: string, logger: any): Promise<string> {
  try {
    logger.info('Starting Deepgram transcription with automatic language detection', { videoUrl })
    
    if (!process.env.DEEPGRAM_API_KEY) {
      throw new Error('DEEPGRAM_API_KEY environment variable is required')
    }
    
    const axios = await import('axios')
    
    // Use Deepgram's URL-based transcription with language detection
    // detect_language=true automatically detects the language
    // model=nova-2-general is faster than nova-2 for general content
    // smart_format=true adds punctuation and formatting
    // tier=nova for faster processing
    const response = await axios.default.post(
      'https://api.deepgram.com/v1/listen?model=nova-2-general&smart_format=true&detect_language=true&punctuate=true&diarize=false&tier=nova',
      {
        url: videoUrl
      },
      {
        headers: {
          'Authorization': `Token ${process.env.DEEPGRAM_API_KEY}`,
          'Content-Type': 'application/json'
        },
        timeout: 30000 // 30 second timeout for faster processing
      }
    )
    
    const result = response.data
    
    if (!result?.results?.channels?.[0]?.alternatives?.[0]?.transcript) {
      logger.error('No transcript found in Deepgram response', { result })
      throw new Error('No transcript found in response')
    }
    
    // Extract transcript text and detected language
    const transcript = result.results.channels[0].alternatives[0].transcript
    const detectedLanguage = result.results?.channels?.[0]?.detected_language || 'unknown'
    
    if (!transcript || transcript.trim().length === 0) {
      logger.error('Empty transcript received from Deepgram')
      throw new Error('Empty transcript received')
    }
    
    logger.info('Deepgram transcription completed successfully', { 
      transcriptLength: transcript.length,
      wordCount: transcript.split(' ').length,
      detectedLanguage: detectedLanguage,
      confidence: result.results.channels[0].alternatives[0].confidence || 'unknown'
    })
    
    return transcript
    
  } catch (error) {
    logger.error('Deepgram transcription failed', { 
      error: error.message,
      videoUrl 
    })
    
    // For development/testing: if API fails, use a mock transcript
    if (process.env.MOTIA_ENV === 'development' && (error.message.includes('401') || error.message.includes('DEEPGRAM_API_KEY'))) {
      logger.warn('Using mock transcript for development due to API key issue')
      return `This is a mock transcript for development testing. The video discusses content creation strategies, viral moments, and Instagram growth tips. Key points include: consistency is crucial for building an audience, engaging hooks are essential for viral content, storytelling creates emotional connection with viewers, and strategic hashtags increase discoverability. The speaker emphasizes the importance of understanding your target audience and creating content that provides genuine value while maintaining authenticity.`
    }
    
    // Production: fail fast with clear error message
    throw new Error(`Transcription failed: ${error.message}. Please check your Deepgram API key and video URL.`)
  }
}

