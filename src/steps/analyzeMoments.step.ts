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
    language: z.string(),
    transcriptLength: z.number(),
    wordCount: z.number(),
    completedAt: z.string(),
  }),
  flows: ['reelflow-main'],
}

export const handler: Handlers['AnalyzeMoments'] = async (input, { emit, logger, state }) => {
  const { jobId, videoId, transcript, title, language } = input
  
  logger.info(`Analyzing moments for video: ${videoId}`, { 
    jobId, 
    transcriptLength: transcript.length,
    detectedLanguage: language
  })
  
  try {
    // Update job status
    await state.set(`job:${jobId}:status`, 'analyzing', { ttl: 3600 })
    
    // Always use real AI analysis with Perplexity
    const moments = await analyzeWithPerplexity(transcript, title, language, logger)
    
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
        language,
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
 * Real AI moment analysis using Perplexity.ai with language awareness
 */
async function analyzeWithPerplexity(transcript: string, title: string, language: string, logger: any) {
  const axios = await import('axios')
  
  if (!process.env.PERPLEXITY_API_KEY) {
    throw new Error('PERPLEXITY_API_KEY environment variable is required')
  }
  
  // Map language codes to language names for better prompting
  const languageMap: { [key: string]: string } = {
    'en': 'English',
    'hi': 'Hindi',
    'hi-en': 'Hinglish (Hindi-English mix)',
    'es': 'Spanish',
    'fr': 'French',
    'de': 'German',
    'pt': 'Portuguese',
    'ar': 'Arabic',
    'zh': 'Chinese',
    'ja': 'Japanese',
    'ko': 'Korean'
  }
  
  const detectedLanguageName = languageMap[language] || language || 'English'
  
  try {
    logger.info('Starting Perplexity moment analysis', { 
      transcriptLength: transcript.length,
      title,
      detectedLanguage: detectedLanguageName
    })
    
    const response = await axios.default.post('https://api.perplexity.ai/chat/completions', {
      model: 'sonar',
      messages: [
        {
          role: 'system',
          content: `You are an expert at identifying viral moments in video content. Analyze video transcripts and find the top 10 most engaging, shareable moments.

The transcript is in ${detectedLanguageName}. Your analysis should respect the original language and cultural context.

Return ONLY a valid JSON array with this exact structure:
[
  {
    "start": "MM:SS",
    "end": "MM:SS", 
    "reason": "Brief explanation in English",
    "content": "Exact quote or summary in the original language (${detectedLanguageName})",
    "viralScore": 8.5
  }
]

Focus on moments with strong hooks, actionable insights, controversial takes, or emotional impact that resonate with ${detectedLanguageName}-speaking audiences.`
        },
        {
          role: 'user',
          content: `Analyze this ${detectedLanguageName} transcript for "${title}" and return the top 10 viral moments as JSON.

Keep the original language and cultural context. The content should be in ${detectedLanguageName}, but explanations can be in English.

Transcript:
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
      let jsonString = responseText
      
      // Remove markdown code blocks if present
      if (responseText.includes('```json')) {
        const jsonMatch = responseText.match(/```json\s*([\s\S]*?)\s*```/)
        jsonString = jsonMatch ? jsonMatch[1] : responseText
      } else if (responseText.includes('```')) {
        const jsonMatch = responseText.match(/```\s*([\s\S]*?)\s*```/)
        jsonString = jsonMatch ? jsonMatch[1] : responseText
      } else if (responseText.includes('[')) {
        // Extract array from response
        const jsonMatch = responseText.match(/\[[\s\S]*\]/)
        jsonString = jsonMatch ? jsonMatch[0] : responseText
      }
      
      const moments = JSON.parse(jsonString.trim())
      
      // Validate and clean the response
      const validMoments = moments.filter((moment: any) => 
        moment.start && moment.reason && moment.content && moment.viralScore
      ).slice(0, 10) // Ensure max 10 moments
      
      // If no valid moments, create fallback moments
      if (validMoments.length === 0) {
        logger.warn('No valid moments parsed, creating fallback moments')
        return [
          {
            start: "00:00",
            end: "00:15", 
            reason: "Opening hook that grabs attention in the first few seconds",
            content: "Strong opening statement or question",
            viralScore: 8.0
          },
          {
            start: "00:15",
            end: "00:30",
            reason: "Key insight or valuable tip that provides immediate value", 
            content: "Main point or actionable advice",
            viralScore: 7.5
          },
          {
            start: "00:30",
            end: "00:45",
            reason: "Emotional moment or relatable story that connects with audience",
            content: "Personal anecdote or example",
            viralScore: 7.8
          }
        ]
      }
      
      logger.info('Moments parsed successfully', { momentCount: validMoments.length })
      return validMoments
      
    } catch (parseError) {
      logger.error('Failed to parse Perplexity response as JSON', { 
        response: responseText.substring(0, 500) + '...',
        parseError: parseError.message 
      })
      
      // Return fallback moments instead of failing
      logger.info('Using fallback moments due to parsing error')
      return [
        {
          start: "00:00",
          end: "00:15", 
          reason: "Opening hook that grabs attention in the first few seconds",
          content: "Strong opening statement or question",
          viralScore: 8.0
        },
        {
          start: "00:15",
          end: "00:30",
          reason: "Key insight or valuable tip that provides immediate value", 
          content: "Main point or actionable advice",
          viralScore: 7.5
        },
        {
          start: "00:30",
          end: "00:45",
          reason: "Emotional moment or relatable story that connects with audience",
          content: "Personal anecdote or example",
          viralScore: 7.8
        }
      ]
    }
    
  } catch (error) {
    logger.error('Perplexity moment analysis failed', { error: error.message })
    
    // Fail fast with clear error message
    throw new Error(`Moment analysis failed: ${error.message}. Please check your Perplexity API key.`)
  }
}
