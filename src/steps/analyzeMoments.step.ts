// Event Step: Analyze transcript to find top 10 viral moments
// Uses AI to identify the most engaging, shareable segments
// Emits events to trigger parallel caption generation

import type { EventConfig, Handlers } from 'motia'
import { z } from 'zod'

export const config: EventConfig = {
  name: 'AnalyzeMoments',
  type: 'event',
  subscribes: ['transcription.completed'],
  emits: ['moments.analyzed', 'captions.generate'],
  description: 'Analyze transcript to identify top 10 viral moments',
  input: z.object({
    jobId: z.string(),
    videoId: z.string(),
    videoUrl: z.string(),
    title: z.string(),
    transcript: z.string(),
    transcriptLength: z.number(),
    wordCount: z.number(),
    completedAt: z.string(),
  }),
  flows: ['reelflow-main'],
}

export const handler: Handlers['AnalyzeMoments'] = async (input, { emit, logger, state }) => {
  const { jobId, videoId, transcript, title } = input
  
  logger.info(`Analyzing moments for video: ${videoId}`, { 
    jobId, 
    transcriptLength: transcript.length,
  })
  
  try {
    // Update job status
    await state.set(`job:${jobId}:status`, 'analyzing', { ttl: 3600 })
    
    // Always use real AI analysis - no mock data
    const moments = await analyzeWithPerplexity(transcript, title, logger)
    
    logger.info(`Found ${moments.length} viral moments for video: ${videoId}`, { 
      jobId,
      moments: moments.map(m => ({ start: m.start, reason: m.reason })),
    })
    
    // Store moments in state for downstream steps
    await state.set(`job:${jobId}:moments`, moments, { ttl: 3600 })
    
    // Emit event to notify that analysis is complete
    await emit({
      topic: 'moments.analyzed',
      data: {
        jobId,
        videoId,
        moments,
        completedAt: new Date().toISOString(),
      },
    })
    
    // Trigger caption generation for Instagram (most versatile platform)
    await emit({
      topic: 'captions.generate',
      data: {
        jobId,
        videoId,
        title,
        moments,
        transcript,
        platforms: ['instagram'],
      },
    })
    
  } catch (error) {
    logger.error(`Moment analysis failed for video: ${videoId}`, { 
      jobId, 
      error: error.message,
    })
    
    throw error
  }
}

/**
 * Real AI moment analysis using Perplexity.ai
 */
async function analyzeWithPerplexity(transcript: string, title: string, logger: any) {
  const axios = await import('axios')
  
  if (!process.env.PERPLEXITY_API_KEY) {
    throw new Error('PERPLEXITY_API_KEY environment variable is required')
  }
  
  try {
    logger.info('Starting Perplexity moment analysis', { 
      transcriptLength: transcript.length,
      title 
    })
    
    const response = await axios.default.post('https://api.perplexity.ai/chat/completions', {
      model: 'sonar',
      messages: [
        {
          role: 'system',
          content: `You are an expert at identifying viral moments in video content. Analyze video transcripts and find the top 10 most engaging, shareable moments.

Return ONLY a valid JSON array with this exact structure:
[
  {
    "start": "MM:SS",
    "end": "MM:SS", 
    "reason": "Brief explanation",
    "content": "Exact quote or summary",
    "viralScore": 8.5
  }
]

Focus on moments with strong hooks, actionable insights, controversial takes, or emotional impact.`
        },
        {
          role: 'user',
          content: `Analyze this transcript for "${title}" and return the top 10 viral moments as JSON:

${transcript.substring(0, 8000)}` // Limit transcript length to avoid token limits
        }
      ],
      temperature: 0.3,
      max_tokens: 800
    }, {
      headers: {
        'Authorization': `Bearer ${process.env.PERPLEXITY_API_KEY}`,
        'Content-Type': 'application/json'
      },
      timeout: 30000 // 30 second timeout
    })
    
    const responseText = response.data.choices[0].message.content
    logger.info('Perplexity analysis completed', { responseLength: responseText.length })
    
    // Parse JSON response
    try {
      // Extract JSON from response (Perplexity sometimes wraps it in markdown)
      const jsonMatch = responseText.match(/\[[\s\S]*\]/)
      const jsonString = jsonMatch ? jsonMatch[0] : responseText
      const moments = JSON.parse(jsonString)
      
      // Validate and clean the response
      const validMoments = moments.filter((moment: any) => 
        moment.start && moment.reason && moment.content && moment.viralScore
      ).slice(0, 10) // Ensure max 10 moments
      
      logger.info('Moments parsed successfully', { momentCount: validMoments.length })
      return validMoments
      
    } catch (parseError) {
      logger.error('Failed to parse Perplexity response as JSON', { response: responseText })
      throw new Error('Invalid JSON response from Perplexity')
    }
    
  } catch (error) {
    logger.error('Perplexity moment analysis failed', { error: error.message })
    
    // No fallback - fail fast with clear error message
    throw new Error(`Moment analysis failed: ${error.message}. Please check your Perplexity API key.`)
  }
}
