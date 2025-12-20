// Event Step: Package all results into final output
// Waits for all parallel caption generators to complete
// Combines everything into the final JSON response

import type { EventConfig, Handlers } from 'motia'
import { z } from 'zod'
import { promises as fs } from 'fs'
import { join } from 'path'

// Create temp directory for job tracking
const TEMP_DIR = join(process.cwd(), 'temp', 'jobs')

async function ensureTempDir() {
  try {
    await fs.mkdir(TEMP_DIR, { recursive: true })
  } catch (error) {
    // Directory already exists
  }
}

async function saveJobData(jobId: string, key: string, data: any, logger?: any) {
  await ensureTempDir()
  const filePath = join(TEMP_DIR, `${jobId}_${key}.json`)
  await fs.writeFile(filePath, JSON.stringify(data))
  
  // Force file system sync
  const fd = await fs.open(filePath, 'r')
  await fd.sync()
  await fd.close()
  
  logger?.info(`💾 Saved ${key} data for job ${jobId}`, { 
    filePath,
    dataSize: JSON.stringify(data).length 
  })
}

async function loadJobData(jobId: string, key: string, logger?: any) {
  try {
    await ensureTempDir()
    const filePath = join(TEMP_DIR, `${jobId}_${key}.json`)
    
    // Check if file exists first
    try {
      await fs.access(filePath)
    } catch {
      logger?.info(`❌ File does not exist: ${jobId}_${key}`, { filePath })
      return null
    }
    
    const data = await fs.readFile(filePath, 'utf-8')
    const parsed = JSON.parse(data)
    logger?.info(`✅ Loaded ${key} data for job ${jobId}`, { 
      filePath, 
      dataLength: typeof parsed === 'string' ? parsed.length : Array.isArray(parsed) ? parsed.length : 'object'
    })
    return parsed
  } catch (error) {
    logger?.info(`❌ Failed to load job data: ${jobId}_${key}`, { 
      error: error.message,
      filePath: join(TEMP_DIR, `${jobId}_${key}.json`)
    })
    return null
  }
}

export const config: EventConfig = {
  name: 'PackageResults',
  type: 'event',
  subscribes: [
    'captions.instagram.completed',
    'transcription.completed',
    'moments.analyzed',
  ],
  emits: ['job.completed'],
  description: 'Package all generated content into final output format',
  input: z.object({
    jobId: z.string(),
    videoId: z.string(),
    videoUrl: z.string().optional(),
    title: z.string().optional(),
    platform: z.string().optional(),
    captions: z.array(z.string()).optional(),

    transcript: z.string().optional(),
    language: z.string().optional(),
    transcriptLength: z.number().optional(),
    wordCount: z.number().optional(),
    moments: z.array(z.any()).optional(),
    completedAt: z.string(),
  }),
  flows: ['reelflow-main'],
}

export const handler: Handlers['PackageResults'] = async (input, { emit, logger, state }) => {
  const { jobId, videoId, platform, captions, transcript, moments } = input
  
  logger.info(`Processing completion event for job: ${jobId}`, { 
    videoId, 
    platform,
    hasCaption: !!captions,

    hasTranscript: !!transcript,
    hasMoments: !!moments,
  })
  
  try {
    // Store incoming data using file system
    if (transcript) {
      await saveJobData(jobId, 'transcript', transcript, logger)
      logger.info(`✅ Stored transcript for job ${jobId}`, { length: transcript.length })
    }
    
    if (moments) {
      await saveJobData(jobId, 'moments', moments, logger)
      logger.info(`✅ Stored moments for job ${jobId}`, { count: moments.length })
    }
    
    if (captions && platform) {
      await saveJobData(jobId, `captions_${platform}`, captions, logger)
      logger.info(`✅ Stored ${platform} captions for job ${jobId}`, { count: captions.length })
    }

    
    // Delay to ensure file writes are complete
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // Check if all required components exist
    const [
      storedTranscript,
      storedMoments,
      storedInstagram,
    ] = await Promise.all([
      loadJobData(jobId, 'transcript', logger),
      loadJobData(jobId, 'moments', logger),
      loadJobData(jobId, 'captions_instagram', logger),
    ])
    
    const hasAllComponents = storedTranscript && storedMoments && storedInstagram
    
    logger.info(`🔍 Job ${jobId} completion check:`, {
      hasTranscript: !!storedTranscript,
      hasMoments: !!storedMoments,
      hasInstagram: !!storedInstagram,
      allCompleted: hasAllComponents,
      transcriptLength: storedTranscript ? storedTranscript.length : 0,
      momentsCount: storedMoments ? storedMoments.length : 0,
      instagramCount: storedInstagram ? storedInstagram.length : 0,
    })
    
    if (!hasAllComponents) {
      logger.info(`⏳ Job ${jobId} not yet complete, waiting for more components`)
      return // Wait for more components
    }
    
    logger.info(`🎉 ALL COMPONENTS READY! Packaging final results for job: ${jobId}`, { videoId })
    
    // Package final results
    const finalResults = {
      jobId,
      videoId,
      transcript: storedTranscript,
      moments: storedMoments.map((m: any) => ({
        start: m.start,
        end: m.end,
        reason: m.reason,
        viralScore: m.viralScore,
      })),
      captions: {
        instagram: storedInstagram,
      },

      generatedAt: new Date().toISOString(),
      stats: {
        transcriptWordCount: storedTranscript.split(' ').length,
        momentsFound: storedMoments.length,
        captionsGenerated: {
          instagram: storedInstagram.length,
        },

      },
    }
    
    // Store final results in both file system and state
    await saveJobData(jobId, 'results', finalResults, logger)
    await state.set(`job:${jobId}:results`, finalResults, { ttl: 7200 })
    await state.set(`job:${jobId}:status`, 'completed', { ttl: 7200 })
    
    logger.info(`🚀 JOB COMPLETED SUCCESSFULLY: ${jobId}`, {
      videoId,
      transcriptWords: finalResults.stats.transcriptWordCount,
      momentsFound: finalResults.stats.momentsFound,
      totalCaptions: finalResults.stats.captionsGenerated.instagram,

    })
    
    // Emit final completion event
    await emit({
      topic: 'job.completed',
      data: {
        jobId,
        videoId,
        status: 'completed',
        results: finalResults,
        completedAt: new Date().toISOString(),
      },
    })
    
    // Clean up individual component files (keep results)
    try {
      await Promise.all([
        fs.unlink(join(TEMP_DIR, `${jobId}_transcript.json`)).catch(() => {}),
        fs.unlink(join(TEMP_DIR, `${jobId}_moments.json`)).catch(() => {}),
        fs.unlink(join(TEMP_DIR, `${jobId}_captions_instagram.json`)).catch(() => {}),
      ])
    } catch (error) {
      // Ignore cleanup errors
    }
    
  } catch (error) {
    logger.error(`❌ Failed to package results for job: ${jobId}`, { 
      videoId,
      error: error.message,
    })
    
    // Update job status to failed
    await state.set(`job:${jobId}:status`, 'failed', { ttl: 3600 })
    await state.set(`job:${jobId}:error`, error.message, { ttl: 3600 })
    
    throw error
  }
}