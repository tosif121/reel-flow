// API Step: Submit YouTube video URL for processing
// Validates URL and triggers the content repurposing workflow
// Returns job ID for tracking progress

import type { ApiRouteConfig, Handlers } from 'motia';
import { z } from 'zod';

export const config: ApiRouteConfig = {
  name: 'SubmitVideo',
  type: 'api',
  method: 'POST',
  path: '/api/reelflow/submit',
  emits: ['video.submitted'],
  description: 'Submit YouTube video URL for content repurposing',
  bodySchema: z.object({
    videoUrl: z.string().url('Must be a valid URL'),
    title: z.string().optional(),
    description: z.string().optional(),
  }),
  responseSchema: {
    200: z.object({
      jobId: z.string(),
      status: z.literal('submitted'),
      message: z.string(),
      estimatedTime: z.string(),
    }),
    400: z.object({
      error: z.string(),
      details: z.string().optional(),
    }),
  },
  flows: ['reelflow-main'],
};

export const handler: Handlers['SubmitVideo'] = async (req, { emit, logger, state }) => {
  const { videoUrl, title, description } = req.body;

  // Validate YouTube URL format
  const youtubeRegex = /^(https?:\/\/)?(www\.)?(youtube\.com\/watch\?.*v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/;

  if (!youtubeRegex.test(videoUrl)) {
    return {
      status: 400,
      body: {
        error: 'Invalid YouTube URL',
        details: 'Please provide a valid YouTube video URL (youtube.com/watch?v= or youtu.be/)',
      },
    };
  }

  // Extract video ID for job tracking
  const videoId = videoUrl.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/)?.[1];
  if (!videoId) {
    return {
      status: 400,
      body: {
        error: 'Could not extract video ID',
        details: 'Unable to parse YouTube video ID from URL',
      },
    };
  }

  const jobId = `job_${videoId}_${Date.now()}`;

  logger.info(`Submitting video for processing: ${videoUrl}`, { jobId, videoId });

  // Create initial job status in state immediately so frontend can track it
  await state.set(`job:${jobId}:status`, 'submitted', { ttl: 3600 });
  await state.set(`job:${jobId}:videoId`, videoId, { ttl: 3600 });
  await state.set(`job:${jobId}:videoUrl`, videoUrl, { ttl: 3600 });
  await state.set(`job:${jobId}:title`, title || `Video ${videoId}`, { ttl: 3600 });

  logger.info(`Created initial job state for: ${jobId}`);

  // Emit event to start the workflow
  // This triggers the transcription job as the first step
  await emit({
    topic: 'video.submitted',
    data: {
      jobId,
      videoId,
      videoUrl,
      title: title || `Video ${videoId}`,
      description: description || '',
      submittedAt: new Date().toISOString(),
    },
  });

  return {
    status: 200,
    body: {
      jobId,
      status: 'submitted',
      message: 'Video submitted for processing. Transcription will begin shortly.',
      estimatedTime: '15-25 seconds',
    },
  };
};
