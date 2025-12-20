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
    
    // Always use real transcription with Deepgram API
    const { transcript, language } = await transcribeWithDeepgram(videoUrl, title, logger)
    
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
async function transcribeWithDeepgram(videoUrl: string, title: string, logger: any): Promise<{transcript: string, language: string}> {
  try {
    logger.info('Starting Deepgram transcription with automatic language detection', { videoUrl })
    
    if (!process.env.DEEPGRAM_API_KEY) {
      throw new Error('DEEPGRAM_API_KEY environment variable is required')
    }
    
    const axios = await import('axios')
    
    // Use Deepgram's URL-based transcription with language detection
    // detect_language=true automatically detects the language
    // model=nova-2-general supports multiple languages including Hindi, English, Hinglish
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
    const detectedLanguage = result.results?.channels?.[0]?.detected_language || 'en'
    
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
    
    return { transcript, language: detectedLanguage }
    
  } catch (error) {
    logger.error('Deepgram transcription failed', { 
      error: error.message,
      videoUrl 
    })
    
    // Fail fast with clear error message
    throw new Error(`Transcription failed: ${error.message}. Please check your Deepgram API key and video URL.`)
  }
}

