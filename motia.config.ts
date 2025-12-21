import { defineConfig } from '@motiadev/core'
import endpointPlugin from '@motiadev/plugin-endpoint/plugin'
import logsPlugin from '@motiadev/plugin-logs/plugin'
import observabilityPlugin from '@motiadev/plugin-observability/plugin'
import statesPlugin from '@motiadev/plugin-states/plugin'
// import bullmqPlugin from '@motiadev/plugin-bullmq/plugin'
import { config } from 'dotenv'

// Load environment variables from .env.local first, then .env
config({ path: '.env.local' })
config({ path: '.env' })

export default defineConfig({
  plugins: [observabilityPlugin, statesPlugin, endpointPlugin, logsPlugin], // Removed bullmqPlugin temporarily
  server: {
    port: parseInt(process.env.MOTIA_PORT || '3001'),
  },
})
