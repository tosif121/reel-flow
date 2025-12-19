// Flow: ReelFlow Main Workflow
// NOOP step for Motia Workbench visualization
// Represents the complete reel flow pipeline

import type { EventConfig, Handlers } from 'motia'
import { z } from 'zod'

export const config: EventConfig = {
  name: 'ReelFlowMain',
  type: 'event',
  subscribes: [], // NOOP - doesn't actually process events
  emits: [],
  description: 'Main reel flow workflow visualization',
  input: z.object({}),
  flows: ['reelflow-main'],
}

export const handler: Handlers['ReelFlowMain'] = async (input, { logger }) => {
  // This is a NOOP step used only for Workbench visualization
  // The actual workflow is handled by individual steps
  logger.info('ReelFlow main flow visualization step')
}