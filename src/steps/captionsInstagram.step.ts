// Event Step: Generate Instagram Reels captions
// Runs in parallel with other caption generators
// Creates engaging captions with strategic hashtags

import type { EventConfig, Handlers } from 'motia'
import { z } from 'zod'

export const config: EventConfig = {
  name: 'CaptionsInstagram',
  type: 'event',
  subscribes: ['captions.generate'],
  emits: ['captions.instagram.completed'],
  description: 'Generate Instagram Reels captions with strategic hashtags',
  input: z.object({
    jobId: z.string(),
    videoId: z.string(),
    title: z.string(),
    moments: z.array(z.object({
      start: z.string(),
      end: z.string(),
      reason: z.string(),
      content: z.string(),
      viralScore: z.number(),
    })),
    transcript: z.string(),
    language: z.string(),
    platforms: z.array(z.string()),
  }),
  flows: ['reelflow-main'],
}

export const handler: Handlers['CaptionsInstagram'] = async (input, { emit, logger, state }) => {
  const { jobId, videoId, moments, title, language } = input
  
  logger.info(`Generating Instagram captions for video: ${videoId}`, { 
    jobId,
    momentCount: moments.length,
    detectedLanguage: language
  })
  
  try {
    // Always use real AI generation with Perplexity
    const captions = await generateInstagramCaptions(moments, title, input.transcript, language, logger)
    
    logger.info(`Generated ${captions.length} Instagram captions for video: ${videoId}`, { 
      jobId,
    })
    
    // Store captions in state
    await state.set(`job:${jobId}:captions:instagram`, captions, { ttl: 3600 })
    
    // Emit completion event
    await emit({
      topic: 'captions.instagram.completed',
      data: {
        jobId,
        videoId,
        platform: 'instagram',
        captions,
        completedAt: new Date().toISOString(),
      },
    })
    
  } catch (error) {
    logger.error(`Instagram caption generation failed for video: ${videoId}`, { 
      jobId, 
      error: error.message,
    })
    
    throw error
  }
}

/**
 * Real Instagram caption generator using Perplexity.ai with language awareness
 */
async function generateInstagramCaptions(moments: any[], title: string, transcript: string, language: string, logger: any): Promise<string[]> {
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
    logger.info('Generating Instagram captions with Perplexity', { 
      momentCount: moments.length,
      detectedLanguage: detectedLanguageName
    })
    
    const response = await axios.default.post('https://api.perplexity.ai/chat/completions', {
      model: 'sonar',
      messages: [
        {
          role: 'system',
          content: `Create 5 viral Instagram captions (300-400 words each) in ${detectedLanguageName}:

LANGUAGE RULES:
- If content is in Hindi: Write captions in Hindi with Devanagari script
- If content is in Hinglish: Write captions in Hinglish (Hindi-English mix) using Roman script
- If content is in English: Write captions in English
- Always use English hashtags regardless of caption language
- Maintain cultural context and authenticity for ${detectedLanguageName}-speaking audience

STRUCTURE: Hook + Story + Value + CTA + Hashtags
- Strong opening hook that stops scrolling
- Engaging story or insight from the video
- Clear value proposition for viewers
- Strong call-to-action
- 8-12 relevant hashtags in English

Return as JSON array of strings only.`
        },
        {
          role: 'user',
          content: `Create Instagram Reels captions in ${detectedLanguageName} for the top 5 viral moments from "${title}":

Original transcript language: ${detectedLanguageName}
Transcript sample: "${transcript.substring(0, 200)}..."

Viral moments to highlight:
${JSON.stringify(moments.slice(0, 5), null, 2)}`
        }
      ],
      temperature: 0.7,
      max_tokens: 800
    }, {
      headers: {
        'Authorization': `Bearer ${process.env.PERPLEXITY_API_KEY}`,
        'Content-Type': 'application/json'
      },
      timeout: 30000 // 30 second timeout
    })
    
    const responseText = response.data.choices[0].message.content
    logger.info('Instagram captions generated', { responseLength: responseText.length })
    
    try {
      // Extract JSON from response
      const jsonMatch = responseText.match(/\[[\s\S]*\]/)
      const jsonString = jsonMatch ? jsonMatch[0] : responseText
      const captions = JSON.parse(jsonString)
      
      if (!Array.isArray(captions)) {
        throw new Error('Response is not an array')
      }
      
      // Ensure all captions are strings
      const stringCaptions = captions.map(caption => 
        typeof caption === 'string' ? caption : 
        typeof caption === 'object' && caption.caption ? caption.caption :
        JSON.stringify(caption)
      )
      
      logger.info('Instagram captions parsed successfully', { captionCount: stringCaptions.length })
      return stringCaptions.slice(0, 5) // Ensure max 5 captions
      
    } catch (parseError) {
      logger.error('Failed to parse Instagram captions as JSON', { response: responseText })
      throw new Error('Invalid JSON response from Perplexity')
    }
    
  } catch (error) {
    logger.error('Instagram caption generation failed', { error: error.message })
    
    // Fail fast with clear error message
    throw new Error(`Caption generation failed: ${error.message}. Please check your Perplexity API key.`)
  }
}
