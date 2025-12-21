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
    // Update job status to generating
    await state.set(`job:${jobId}:status`, 'generating', { ttl: 3600 })
    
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
          content: `Create 5 SHORT Instagram captions (2-3 lines max) in ${detectedLanguageName}:

CAPTION STYLE:
- Write like a REAL HUMAN, not a robot
- Keep it SHORT: 2-3 lines maximum
- Natural, conversational tone
- Add relevant emojis naturally
- End with 5-8 hashtags only

LANGUAGE RULES:
- If Hindi: Write in Hindi/Hinglish mix (natural for Indian creators)
- If English: Write casual, friendly English
- Use emojis that fit the content naturally

STRUCTURE: 
Line 1: Hook/Question (grab attention)
Line 2: Main point/insight 
Line 3: Call to action (optional)
Hashtags: 5-8 relevant ones

Return as JSON array of strings only.`
        },
        {
          role: 'user',
          content: `Create SHORT Instagram captions for "${title}":

Make them sound HUMAN and NATURAL, not like AI wrote them.
Keep each caption to 2-3 lines maximum.

FULL VIDEO CONTENT: "${transcript}"

Create 5 different captions that feel authentic and engaging.`
        }
      ],
      temperature: 0.7,
      max_tokens: 1500 // Increased for full transcript analysis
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
      // Extract JSON from response (handle markdown code blocks)
      let jsonString = responseText
      
      // Remove markdown code blocks if present
      if (responseText.includes('```json')) {
        const jsonMatch = responseText.match(/```json\s*([\s\S]*?)\s*```/)
        jsonString = jsonMatch ? jsonMatch[1] : responseText
      } else if (responseText.includes('[')) {
        // Extract array from response
        const jsonMatch = responseText.match(/\[[\s\S]*\]/)
        jsonString = jsonMatch ? jsonMatch[0] : responseText
      }
      
      const captions = JSON.parse(jsonString.trim())
      
      if (!Array.isArray(captions)) {
        throw new Error('Response is not an array')
      }
      
      // Ensure all captions are strings and properly formatted
      const stringCaptions = captions.map(caption => {
        if (typeof caption === 'string') {
          return caption.trim()
        } else if (typeof caption === 'object' && caption.caption) {
          return caption.caption.trim()
        } else {
          return JSON.stringify(caption)
        }
      }).filter(caption => caption.length > 50) // Filter out very short captions
      
      logger.info('Instagram captions parsed successfully', { 
        captionCount: stringCaptions.length,
        avgLength: Math.round(stringCaptions.reduce((sum, cap) => sum + cap.length, 0) / stringCaptions.length)
      })
      
      return stringCaptions.slice(0, 5) // Ensure max 5 captions
      
    } catch (parseError) {
      logger.error('Failed to parse Instagram captions as JSON', { 
        response: responseText.substring(0, 500) + '...',
        parseError: parseError.message 
      })
      
      // Fallback: create simple, human captions if API fails
      const lines = responseText.split('\n').filter(line => line.trim().length > 20 && line.trim().length < 200)
      if (lines.length >= 3) {
        logger.info('Using fallback caption extraction', { extractedCount: lines.length })
        return lines.slice(0, 5)
      }
      
      // Last resort: generate simple captions based on title
      logger.warn('Creating simple fallback captions')
      return generateSimpleCaptions(title, language, logger)
    }
    
  } catch (error) {
    logger.error('Instagram caption generation failed, using simple fallback', { error: error.message })
    
    // Generate simple captions as fallback
    return generateSimpleCaptions(title, language, logger)
  }
}

/**
 * Generate simple, human-like captions when API fails
 */
function generateSimpleCaptions(title: string, language: string, logger: any): string[] {
  logger.info('Generating simple human-like captions', { title, language })
  
  if (language === 'hi' || title.toLowerCase().includes('dhruv')) {
    // Hindi/Hinglish captions
    return [
      `Ye video dekh kar mind blown ho gaya! 🤯\nKya aapko pata tha ye sab?\n\n#DhruvRathee #FactCheck #MindBlown #Viral #Truth`,
      
      `Sach mein ye itna important hai? 😱\nComments mein batao aapka kya lagta hai!\n\n#Reality #Facts #Discussion #Trending #Awareness`,
      
      `Aise videos aur chahiye! 🔥\nShare karo taaki sabko pata chale\n\n#Educational #MustWatch #ShareKaro #Awareness #Truth`,
      
      `Pehle mujhe nahi pata tha ye sab 😮\nAb samajh aaya ki reality kya hai\n\n#Learning #RealTalk #Exposed #FactCheck #Viral`,
      
      `Ye dekh kar sab clear ho gaya! ✨\nAgar helpful laga to like karo\n\n#Clarity #Understanding #Helpful #LikeKaro #Share`
    ]
  } else {
    // English captions
    return [
      `This completely changed my perspective! 🤯\nDid you know about this?\n\n#MindBlown #FactCheck #Viral #Truth #Awareness`,
      
      `Wait, is this actually true? 😱\nLet me know what you think in comments!\n\n#Reality #Facts #Discussion #Trending #Thoughts`,
      
      `We need more content like this! 🔥\nShare if you found this valuable\n\n#Educational #MustWatch #Share #Awareness #Value`,
      
      `I had no idea about this before 😮\nNow everything makes sense\n\n#Learning #RealTalk #Exposed #FactCheck #Clarity`,
      
      `This cleared up so much confusion! ✨\nHit like if this helped you too\n\n#Helpful #Understanding #Clear #Like #Share`
    ]
  }
}
