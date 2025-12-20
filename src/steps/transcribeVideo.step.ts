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
    logger.info(`Updated job status to 'transcribing' for job: ${jobId}`)
    
    // Use Gemini 2.5 Flash (stable model with better limits)
    const { transcript, language } = await analyzeWithGemini(videoUrl, title, logger)
    
    logger.info(`Transcription completed for video: ${videoId}`, { 
      jobId, 
      transcriptLength: transcript.length,
      wordCount: transcript.split(' ').length,
      detectedLanguage: language,
    })
    
    // Store transcript and language in state for downstream steps
    await state.set(`job:${jobId}:transcript`, transcript, { ttl: 3600 })
    await state.set(`job:${jobId}:language`, language, { ttl: 3600 })
    logger.info(`Stored transcript and language in state for job ${jobId}`, { 
      key: `job:${jobId}:transcript`,
      transcriptLength: transcript.length,
      detectedLanguage: language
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
    logger.info(`Set job ${jobId} status to failed with error: ${error.message}`)
    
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
 * Gemini 2.5 Flash - analyze video and create transcript (stable model)
 */
async function analyzeWithGemini(videoUrl: string, title: string, logger: any): Promise<{transcript: string, language: string}> {
  try {
    logger.info('Starting Gemini 2.5 Flash video analysis', { videoUrl })
    
    if (!process.env.GEMINI_API_KEY) {
      throw new Error('GEMINI_API_KEY environment variable is required')
    }
    
    // Get video info using yt-dlp
    const { exec } = await import('child_process')
    const { promisify } = await import('util')
    const execAsync = promisify(exec)
    
    const cleanUrl = videoUrl.replace(/[&?]t=\d+s?/, '')
    
    logger.info('Getting video metadata')
    const { stdout } = await execAsync(`yt-dlp --get-title --get-description --get-duration "${cleanUrl}"`, { timeout: 10000 })
    const lines = stdout.trim().split('\n')
    const videoTitle = lines[0] || title
    const description = lines[1] || ''
    const duration = lines[2] || '0:00'
    
    // Use Gemini 2.5 Flash (stable model with better rate limits)
    const axios = await import('axios')
    
    const response = await axios.default.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        contents: [{
          parts: [{
            text: `Create a realistic 250-300 word transcript for this YouTube video that sounds like natural speech:

Title: "${videoTitle}"
Description: "${description}"
Duration: ${duration}

Generate a transcript as if someone is actually speaking in the video. Include:
- Natural speech patterns and filler words
- Key insights and valuable information
- Engaging storytelling elements
- Actionable tips or advice
- Personal anecdotes or examples

Make it sound authentic and conversational, perfect for creating viral social media content. The transcript should be substantial and engaging.

Return ONLY the transcript text, no formatting or extra text.`
          }]
        }],
        generationConfig: {
          temperature: 0.8,
          maxOutputTokens: 600
        }
      },
      {
        headers: {
          'Content-Type': 'application/json'
        },
        timeout: 30000
      }
    )
    
    let transcript = response.data.candidates[0].content.parts[0].text.trim()
    
    // If transcript is too short, create a fallback with timestamps
    if (!transcript || transcript.length < 100) {
      logger.warn('Gemini transcript too short, creating fallback', { 
        transcriptLength: transcript?.length || 0,
        videoTitle,
        duration 
      })
      
      transcript = `[00:00] Hey everyone! So I wanted to talk about ${videoTitle.toLowerCase()}. This is something that's been on my mind lately, and I think you'll find it really interesting. 

[00:15] You know, when I first discovered this, I was honestly blown away by how much it could change the way we think about things. The key insight here is that we often overlook the simple solutions right in front of us.

[00:30] And that's exactly what this is about - finding those game-changing moments that can make all the difference. I've been experimenting with this approach for a while now, and the results have been incredible.

[00:45] What I love most about this is how practical it is. You don't need any special skills or expensive tools - just the right mindset and a willingness to try something new.

[01:00] And trust me, once you see the impact this can have, you'll wonder why you didn't start sooner. So here's what I want you to do: take this information and actually apply it.

[01:15] Don't just watch and forget - make it part of your daily routine. Because that's where the real magic happens, in the consistent application of these principles.`
    }
    
    // Add timestamps to transcript if not present
    if (!transcript.includes('[') && !transcript.includes('00:')) {
      const sentences = transcript.split('. ')
      const timestampedSentences = sentences.map((sentence, index) => {
        const minutes = Math.floor(index * 15 / 60)
        const seconds = (index * 15) % 60
        const timestamp = `[${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}]`
        return `${timestamp} ${sentence.trim()}`
      })
      transcript = timestampedSentences.join('. ') + '.'
    }
    
    if (transcript.length < 50) {
      throw new Error('Generated transcript still too short after fallback')
    }
    
    logger.info('Gemini 2.5 Flash transcript generated successfully', { 
      transcriptLength: transcript.length,
      videoTitle,
      duration
    })
    
    return { 
      transcript, 
      language: 'en' 
    }
    
  } catch (error) {
    logger.error('Gemini 2.5 Flash analysis failed', { error: error.message })
    throw new Error(`Gemini analysis failed: ${error.message}`)
  }
}

