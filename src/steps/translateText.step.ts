// API Step: Translate text to different languages
// Uses Perplexity AI for fast and accurate translation

import type { ApiRouteConfig, Handlers } from 'motia'
import { z } from 'zod'

export const config: ApiRouteConfig = {
  name: 'TranslateText',
  type: 'api',
  method: 'POST',
  path: '/api/reelflow/translate',
  emits: [],
  description: 'Translate text to different languages using Perplexity AI',
  responseSchema: {
    200: z.object({
      originalText: z.string(),
      translatedText: z.string(),
      sourceLanguage: z.string(),
      targetLanguage: z.string(),
    }),
    400: z.object({
      error: z.string(),
      message: z.string(),
    }),
  },
  flows: ['reelflow-main'],
}

export const handler: Handlers['TranslateText'] = async (req, { logger }) => {
  const { text, targetLanguage, sourceLanguage } = req.body
  
  logger.info(`🌐 Fast translation to ${targetLanguage}`, { 
    textLength: text.length,
    sourceLanguage,
    targetLanguage
  })
  
  try {
    if (!process.env.PERPLEXITY_API_KEY) {
      return {
        status: 400,
        body: {
          error: 'Configuration error',
          message: 'Translation service not available - PERPLEXITY_API_KEY missing',
        },
      }
    }

    // Optimized prompt for fast, accurate translation
    const prompt = `Translate this text to ${targetLanguage}. Keep it natural and preserve any formatting:

${text}`

    const startTime = Date.now()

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
            content: 'You are a professional translator. Translate accurately while preserving meaning and tone. Return only the translated text, no explanations.',
          },
          { 
            role: 'user', 
            content: prompt 
          },
        ],
        max_tokens: Math.min(4000, Math.max(500, text.length * 3)), // Remove artificial limits
        temperature: 0.1,
      }),
    });

    if (!apiRes.ok) {
      const errorText = await apiRes.text()
      logger.error('Perplexity API error', { status: apiRes.status, error: errorText })
      throw new Error(`Perplexity API error: ${apiRes.status}`)
    }

    const response = await apiRes.json()
    const translatedText = response.choices?.[0]?.message?.content?.trim()
    if (!translatedText || translatedText.length < 3) {
      throw new Error('Translation failed - empty or too short response')
    }

    const apiTime = ((Date.now() - startTime) / 1000).toFixed(2)
    
    logger.info('✅ Translation completed successfully', { 
      originalLength: text.length,
      translatedLength: translatedText.length,
      targetLanguage,
      apiTimeSeconds: apiTime
    })
    
    return {
      status: 200,
      body: {
        originalText: text,
        translatedText,
        sourceLanguage: sourceLanguage || 'auto-detected',
        targetLanguage,
      },
    }
    
  } catch (error) {
    logger.error('❌ Translation failed', { 
      error: error.message,
      targetLanguage,
      textLength: text.length 
    })
    
    return {
      status: 500,
      body: {
        error: 'Translation failed',
        message: `Unable to translate to ${targetLanguage}. Please try again.`,
      },
    }
  }
}