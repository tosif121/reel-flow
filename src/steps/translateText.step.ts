// API Step: Translate text to different languages
// Uses Gemini for translation with context awareness

import type { ApiRouteConfig, Handlers } from 'motia'
import { z } from 'zod'

export const config: ApiRouteConfig = {
  name: 'TranslateText',
  type: 'api',
  method: 'POST',
  path: '/api/reelflow/translate',
  emits: [],
  description: 'Translate text to different languages',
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
  
  logger.info(`Translating text to ${targetLanguage}`, { 
    textLength: text.length,
    sourceLanguage,
    targetLanguage
  })
  
  try {
    if (!process.env.GEMINI_API_KEY) {
      return {
        status: 400,
        body: {
          error: 'Configuration error',
          message: 'Translation service not available',
        },
      }
    }
    
    const axios = await import('axios')
    
    const response = await axios.default.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        contents: [{
          parts: [{
            text: `Translate the following text to ${targetLanguage}. Maintain the original meaning, tone, and any timestamps in brackets [00:00]. Keep the translation natural and culturally appropriate.

${sourceLanguage ? `Source language: ${sourceLanguage}` : ''}
Target language: ${targetLanguage}

Text to translate:
${text}

Return only the translated text, preserving any timestamps and formatting.`
          }]
        }],
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 1000
        }
      },
      {
        headers: {
          'Content-Type': 'application/json'
        },
        timeout: 30000
      }
    )
    
    const translatedText = response.data.candidates[0].content.parts[0].text.trim()
    
    if (!translatedText || translatedText.length < 10) {
      throw new Error('Translation failed or too short')
    }
    
    logger.info('Translation completed successfully', { 
      originalLength: text.length,
      translatedLength: translatedText.length,
      targetLanguage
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
    logger.error('Translation failed', { error: error.message })
    
    return {
      status: 500,
      body: {
        error: 'Translation failed',
        message: 'Unable to translate text. Please try again.',
      },
    }
  }
}