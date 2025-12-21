// API Step: Get job status and results
// Allows clients to check processing progress and retrieve final results
// Returns different data based on job status (processing vs completed)

import type { ApiRouteConfig, Handlers } from 'motia'
import { z } from 'zod'

export const config: ApiRouteConfig = {
  name: 'GetJobStatus',
  type: 'api',
  method: 'GET',
  path: '/api/reelflow/status/:jobId',
  emits: [],
  description: 'Get job processing status and results',
  responseSchema: {
    200: z.object({
      jobId: z.string(),
      status: z.enum(['submitted', 'transcribing', 'analyzing', 'generating', 'completed', 'failed']),
      progress: z.number().min(0).max(100),
      message: z.string(),
      results: z.object({
        transcript: z.string().optional(),
        moments: z.array(z.object({
          start: z.string(),
          end: z.string(),
          reason: z.string(),
          viralScore: z.number(),
        })).optional(),
        captions: z.object({
          instagram: z.array(z.string()),
        }).optional(),
        stats: z.object({
          transcriptWordCount: z.number(),
          momentsFound: z.number(),
          captionsGenerated: z.object({
            instagram: z.number(),
          }),
        }).optional(),
      }).optional(),
      error: z.string().optional(),
      estimatedTimeRemaining: z.string().optional(),
    }),
    404: z.object({
      error: z.string(),
      message: z.string(),
    }),
  },
  flows: ['reelflow-main'],
}

export const handler: Handlers['GetJobStatus'] = async (req, { logger, state }) => {
  const { jobId } = req.pathParams
  
  logger.info(`Checking status for job: ${jobId}`)
  
  try {
    // Try to get status from state first with proper error handling
    let status = null
    let results = null
    let jobError = null
    
    try {
      status = await state.get(`job:${jobId}:status`)
      results = await state.get(`job:${jobId}:results`)
      jobError = await state.get(`job:${jobId}:error`)
    } catch (stateError) {
      logger.warn(`Failed to get state for job ${jobId}`, { error: stateError.message })
    }
    
    logger.info(`Retrieved status from state for job ${jobId}`, { 
      status, 
      hasResults: !!results,
      hasError: !!jobError
    })
    
    // If we have an error, the job failed
    if (jobError) {
      status = 'failed'
      logger.info(`Job ${jobId} has error, setting status to failed`, { error: jobError })
    }
    
    // If not in state, check file system for completed jobs
    if (!status) {
      const { promises: fs } = await import('fs')
      const { join } = await import('path')
      const tempDir = join(process.cwd(), 'temp', 'jobs')
      
      try {
        const resultsPath = join(tempDir, `${jobId}_results.json`)
        const data = await fs.readFile(resultsPath, 'utf-8')
        results = JSON.parse(data)
        status = 'completed'
        logger.info(`Found completed job in file system: ${jobId}`)
      } catch (fileError) {
        // Check if this is a valid job ID format
        if (jobId.startsWith('job_') && jobId.includes('_')) {
          // Job might be very new and not processed yet, return submitted status
          logger.info(`Job ${jobId} not found in state or filesystem, assuming recently submitted`)
          status = 'submitted'
        } else {
          // Invalid job ID format
          return {
            status: 404,
            body: {
              error: 'Job not found',
              message: `No job found with ID: ${jobId}`,
            },
          }
        }
      }
    }
    
    // Calculate progress based on status
    const progressMap = {
      submitted: 10,
      transcribing: 25,
      analyzing: 50,
      generating: 75,
      completed: 100,
      failed: 0,
    }
    
    const progress = progressMap[status as keyof typeof progressMap] || 10
    
    // Generate status message
    const messageMap = {
      submitted: 'Job submitted, starting transcription...',
      transcribing: 'Transcribing video audio to text...',
      analyzing: 'AI analyzing transcript for viral moments...',
      generating: 'Generating Instagram captions...',
      completed: 'All content generated successfully!',
      failed: `Job failed: ${jobError || 'Unknown error'}`,
    }
    
    const message = messageMap[status as keyof typeof messageMap] || 'Processing...'
    
    // Estimate time remaining (updated for ultra-fast processing)
    const timeMap = {
      submitted: '15-25 seconds',
      transcribing: '10-20 seconds',
      analyzing: '8-15 seconds',
      generating: '5-10 seconds',
      completed: '0 seconds',
      failed: 'N/A',
    }
    
    const estimatedTimeRemaining = timeMap[status as keyof typeof timeMap]
    
    logger.info(`Job ${jobId} status: ${status}`, { progress, hasResults: !!results })
    
    return {
      status: 200,
      body: {
        jobId,
        status,
        progress,
        message,
        results: results || undefined,
        error: jobError || undefined,
        estimatedTimeRemaining,
      },
    }
    
  } catch (error) {
    logger.error(`Failed to get status for job: ${jobId}`, { error: error.message })
    
    return {
      status: 500,
      body: {
        error: 'Internal server error',
        message: 'Failed to retrieve job status',
      },
    }
  }
}