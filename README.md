# ReelFlow AI

> Turn YouTube videos into viral Instagram captions in 30-60 seconds

ReelFlow AI uses Motia's event-driven architecture to orchestrate AI services, transforming YouTube videos into 5 excellent, viral-ready Instagram captions with hashtags.

**🔗 Repository**: https://github.com/tosif121/reel-flow.git

## 🚀 Quick Start

```bash
# 1. Clone the repository
git clone https://github.com/tosif121/reel-flow.git
cd reel-flow

# 2. Install backend dependencies
npm install

# 3. Set up environment variables
cp .env.example .env.local
# Edit .env.local and add your API keys:
# - Get Perplexity API key: https://www.perplexity.ai/settings/api
# - Get Deepgram API key: https://console.deepgram.com/

# 4. Start Motia backend (Terminal 1)
npm run dev
# Backend runs on http://localhost:3001

# 5. Install and start UI (Terminal 2)
cd reelflow-ui
npm install
npm run dev
# UI runs on http://localhost:3000

# 6. Test the system
# Open http://localhost:3000 in your browser
# Submit a YouTube video URL and get 5 viral Instagram captions!

# 7. View Motia Workbench (optional)
# Open http://localhost:3001 to see the workflow visualization
```

## � TMhe Problem

Content creators struggle with Instagram caption creation:
- Spend 2+ hours writing captions for each video
- Difficulty finding viral moments in long-form content
- Inconsistent posting due to caption writer's block
- Generic captions that don't drive engagement

**Result**: Poor engagement, inconsistent posting, missed viral opportunities

## 💡 The Solution

**Input**: YouTube video URL  
**Output**: 5 viral Instagram captions

- ✅ Full transcript with automatic language detection
- ✅ Top 10 viral moments identified by AI
- ✅ 5 Instagram captions (300-400 words each)
- ✅ Strategic hashtags included
- ✅ Hook + Story + Value + CTA format
- ✅ Multi-language support (Hindi/Hinglish/English)

**Time saved**: 2+ hours → 30-60 seconds

## 🔧 Prerequisites

Before running ReelFlow AI, make sure you have:

- **Node.js** (v18 or higher)
- **Redis** server running locally
- **API Keys**:
  - [Perplexity AI API Key](https://www.perplexity.ai/settings/api)
  - [Deepgram API Key](https://console.deepgram.com/)

## 📋 Environment Setup

Create a `.env.local` file in the root directory with your API keys:

```bash
# ReelFlow AI Environment Variables
MODE=production

# API Keys (required)
PERPLEXITY_API_KEY=your_perplexity_api_key_here
DEEPGRAM_API_KEY=your_deepgram_api_key_here

# Motia Configuration
MOTIA_PORT=3001
MOTIA_ENV=development

# Redis Configuration
REDIS_URL=redis://localhost:6379
```

## 🏗️ Motia Architecture

### Event-Driven Workflow
```
📹 submitVideo.step.ts        # API endpoint
    ↓ [emits: video.submitted]
🎤 transcribeVideo.step.ts    # AI transcription (30s)
    ↓ [emits: transcription.completed]  
🧠 analyzeMoments.step.ts     # AI finds viral moments
    ↓ [emits: captions.generate]
📸 captionsInstagram.step.ts  # Generate 5 viral captions
    ↓ [emits: captions.instagram.completed]
📦 packageResults.step.ts     # Combines all results
```

### Motia Features Showcased
- ✅ **Real API Integration**: No mock data - uses Deepgram + Perplexity AI
- ✅ **Fast Processing**: Complete workflow in 30-60 seconds
- ✅ **Event-Driven**: Each step emits/subscribes properly  
- ✅ **Quality Focus**: One excellent platform vs multiple mediocre
- ✅ **Durable Workflows**: Retry individual steps, not entire pipeline
- ✅ **State Management**: Redis coordination with 1-hour TTL
- ✅ **Type Safety**: Full Zod schemas, TypeScript throughout

### Tech Stack
- **Motia** - Event-driven backend framework
- **TypeScript** - Type-safe development  
- **Zod** - Schema validation
- **Redis** - State management
- **Perplexity.ai** - Content analysis and generation
- **Deepgram** - Multi-language audio transcription with auto-detection
- **Next.js 15** - Modern React UI
- **Tailwind CSS** - Responsive styling

## 📊 API Usage

### Submit Video for Processing
```bash
curl -X POST http://localhost:3001/api/reelflow/submit \
  -H "Content-Type: application/json" \
  -d '{
    "videoUrl": "https://youtube.com/watch?v=VIDEO_ID",
    "title": "Content Creation Tips",
    "description": "Learn viral content strategies"
  }'

# Response: { "jobId": "job_abc123", "status": "submitted" }
```

### Check Processing Status
```bash
curl http://localhost:3001/api/reelflow/status/job_abc123

# Response includes progress, status, and results when completed
```

### Sample Output
```json
{
  "transcript": "Full video transcript...",
  "moments": [
    {
      "start": "00:00:15",
      "end": "00:00:45", 
      "reason": "Strong hook - addresses viewer pain point",
      "viralScore": 9.2
    }
  ],
  "captions": {
    "instagram": [
      "Here's what I wish someone told me when I started creating content:\n\nMany creators struggle with posting regularly, but consistency is absolutely crucial for building an audience...\n\n#ContentCreator #InstagramReels #CreatorTips"
    ]
  },
  "stats": {
    "transcriptWordCount": 594,
    "momentsFound": 10,
    "captionsGenerated": { "instagram": 5 }
  }
}
```

## 🎬 Live Demo

1. **Start the application** following the Quick Start guide
2. **Open the UI**: http://localhost:3000
3. **Try with a sample video**: Paste any YouTube URL
4. **Watch the magic**: Get 5 viral Instagram captions in 30-60 seconds
5. **View the workflow**: Check http://localhost:3001 for Motia Workbench

### Demo Features
- 🎯 **Real-time processing** with live status updates
- 📱 **Mobile-responsive** dark/light theme UI
- 📊 **Job history** with localStorage persistence
- 🔄 **Auto-polling** for seamless user experience

## 🏆 Why This Matters

- **Massive Problem**: Instagram creators struggle with caption creation
- **Perfect Motia Showcase**: Event-driven, fast processing, state management
- **Real Business Value**: Saves 2+ hours per video
- **Production Ready**: Clean code, proper architecture, 30-60s processing
- **Simple Demo**: Upload URL → Get 5 viral captions instantly

## 📁 Project Structure

```
src/steps/
├── submitVideo.step.ts        # API endpoint
├── transcribeVideo.job.ts     # Background job  
├── analyzeMoments.step.ts     # AI analysis
├── captionsTikTok.step.ts     # Parallel AI agent
├── captionsInstagram.step.ts  # Parallel AI agent
├── captionsYouTube.step.ts    # Parallel AI agent
├── blogPost.step.ts           # Parallel AI agent
├── packageResults.step.ts     # Final orchestration
└── getJobStatus.step.ts       # Status API

reelflow-ui/                  # Dark/cyberpunk UI
├── src/app/page.tsx          # Landing page
├── src/app/repurpose/        # Main interface
└── src/app/demo/             # Live demo
```

## 🚀 Ready for Production

ReelFlow AI demonstrates Motia's power for building production-grade AI systems that solve real-world problems.

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Motia Framework** - For the powerful event-driven architecture
- **Perplexity AI** - For intelligent content analysis and generation
- **Deepgram** - For accurate multi-language transcription
- **Next.js** - For the modern React framework

---

**⭐ Star this repo if ReelFlow AI helped you create viral content!**
