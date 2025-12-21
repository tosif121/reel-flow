# ReelFlow AI

> Complete AI-powered content analysis and viral content generation platform

![ReelFlow AI Workflow](reelflow-ui/public/reel-flow.png)

ReelFlow AI uses Motia's event-driven architecture to orchestrate AI services, transforming YouTube videos into comprehensive content analysis with viral moments, captions, transcripts, and actionable insights.

**🔗 Repository**: https://github.com/tosif121/reel-flow.git

## 🚀 **LIVE DEMO**

**🎬 Demo Video**: https://youtu.be/yo9RZpZKYpc  
**🌐 Frontend (Vercel)**: https://reel-flow-ui.vercel.app/  
**⚡ Backend (Motia Cloud)**: https://q5ewl2-hd8ryq.osif-s7qgcdsdrx.motia.cloud  
**📊 API Gateway**: https://q5ewl2-hd8ryq.osif-s7qgcdsdrx.motia.cloud/api/reelflow

**Environment Variable for Frontend**: `NEXT_PUBLIC_API_URL=https://q5ewl2-hd8ryq.osif-s7qgcdsdrx.motia.cloud`

**Try it now**: Visit https://reel-flow-ui.vercel.app/ and get comprehensive content analysis in 30-60 seconds!

## 📋 Table of Contents

- [🎯 The Problem](#-the-problem)
- [💡 The Solution](#-the-solution)
- [🔧 Prerequisites](#-prerequisites)
- [🚀 Quick Start](#-quick-start)
- [⚙️ Backend Setup (Motia)](#️-backend-setup-motia)
- [🎨 Frontend Setup (Next.js)](#-frontend-setup-nextjs)
- [🏗️ Architecture](#️-architecture)
- [📊 API Documentation](#-api-documentation)
- [🎬 Live Demo](#-live-demo)
- [🚀 Deployment](#-deployment)

## 🎯 The Problem

Content creators struggle with comprehensive content analysis:
- Spend 2+ hours analyzing videos for viral moments and insights
- Difficulty extracting actionable content from long-form videos
- Manual transcript creation and analysis is time-consuming
- Missing viral opportunities due to lack of AI-powered insights
- Need for multi-language content analysis and translation

**Result**: Inefficient content workflows, missed viral opportunities, poor content strategy

## 💡 The Complete Solution

**Input**: YouTube video URL  
**Output**: Comprehensive AI-powered content analysis platform

### 🎯 **Core Features:**
- ✅ **Full Transcript Analysis** - Unlimited word processing with automatic language detection (12+ languages)
- ✅ **5 Viral Moments Detection** - AI identifies highest-potential viral segments with scoring (1-10 scale)
- ✅ **Instagram Caption Generation** - 5 viral-ready captions with strategic hashtags and CTAs
- ✅ **Content Summary & Insights** - AI-powered analysis with sentiment, topics, and actionable recommendations
- ✅ **Multi-Language Support** - Hindi, English, Spanish, French, and 8+ more languages
- ✅ **Interactive Mind Map** - Draggable workflow visualization for content planning
- ✅ **Real-Time Processing** - Complete analysis in 30-60 seconds
- ✅ **Translation Services** - Instant content translation between supported languages
- ✅ **Topic Breakdown** - Detailed analysis of content themes with relevance scoring
- ✅ **Platform Recommendations** - Optimized suggestions for TikTok, Instagram, YouTube Shorts
- ✅ **Engagement Prediction** - AI-powered viral potential scoring for each moment
- ✅ **Content Statistics** - Word count, duration estimates, reading time analysis
- ✅ **5 viral moments** identified with detailed scoring (1-10 scale)
- ✅ **Platform recommendations** for each viral moment
- ✅ **5 Instagram captions** (300-400 words each) with strategic hashtags
- ✅ **Interactive mind map** with draggable workflow interface
- ✅ **Multi-language support** (12+ languages including Hindi/Hinglish/English)
- ✅ **Real-time processing** with live status updates
- ✅ **Modular component architecture** for better maintainability

**Key Features:**
- **Hook + Story + Value + CTA format** for maximum engagement
- **Engagement prediction** for each viral moment
- **Topic breakdown** with relevance scoring
- **Actionable insights** for content creators
- **No mock data** - all real API integrations

**Time saved**: 2+ hours → 30-60 seconds

### 🎨 **User Interface Features:**
- ✅ **Interactive Mind Map** - Draggable workflow visualization for content planning
- ✅ **Real-Time Processing** - Live status updates with progress tracking
- ✅ **Dark/Light Themes** - Beautiful UI with system theme detection
- ✅ **Mobile Responsive** - Optimized for all devices and screen sizes
- ✅ **Job History** - Track and revisit previous analyses with localStorage
- ✅ **Copy Functionality** - One-click copy for captions, transcripts, and insights
- ✅ **Tabbed Interface** - Organized results with easy navigation

### 🤖 **AI-Powered Analysis:**
- ✅ **Sentiment Analysis** - Emotional tone detection with confidence scoring
- ✅ **Topic Breakdown** - Content themes with relevance percentages
- ✅ **Engagement Prediction** - Viral potential scoring for each moment
- ✅ **Platform Optimization** - Tailored recommendations for TikTok, Instagram, YouTube
- ✅ **Content Statistics** - Word count, duration, reading time analysis
- ✅ **Actionable Insights** - Strategic recommendations for content creators

## 🔧 Prerequisites

Before running ReelFlow AI, make sure you have:

- **Node.js** (v18 or higher)
- **Redis** server running locally
- **Python 3.8+** with yt-dlp: `pip install yt-dlp`
- **Git** for version control
- **API Keys**:
  - [Perplexity AI API Key](https://www.perplexity.ai/settings/api) - For content analysis and generation
  - [OpenAI API Key](https://platform.openai.com/api-keys) - For Whisper transcription (primary)
  - [Deepgram API Key](https://console.deepgram.com/) - For audio transcription (fallback)

### Installing Redis

**macOS (using Homebrew):**
```bash
brew install redis
brew services start redis
```

**Ubuntu/Debian:**
```bash
sudo apt update
sudo apt install redis-server
sudo systemctl start redis-server
```

**Windows:**
```bash
# Using WSL2 or Docker
docker run -d -p 6379:6379 redis:alpine
```

## � Quick Start

```bash
# 1. Clone the repository
git clone https://github.com/tosif121/reel-flow.git
cd reel-flow

# 2. Install backend dependencies
npm install

# 3. Set up environment variables
cp .env.example .env.local
# Edit .env.local and add your API keys (see Environment Setup below)

# 4. Start Redis (if not already running)
redis-server

# 5. Start Motia backend (Terminal 1)
npm run dev
# Backend runs on http://localhost:3001

# 6. Install and start UI (Terminal 2)
cd reelflow-ui
npm install
npm run dev
# UI runs on http://localhost:3000

# 7. Test the system
# Open http://localhost:3000 in your browser
# Submit a YouTube video URL and get 5 viral Instagram captions!

# 8. View Motia Workbench (optional)
# Open http://localhost:3001 to see the workflow visualization
```

## ⚙️ Backend Setup (Motia)

### Environment Configuration

Create a `.env.local` file in the **root directory** with your API keys:

```bash
# ReelFlow AI Environment Variables
MODE=production

# API Keys (required)
PERPLEXITY_API_KEY=your_perplexity_api_key_here
OPENAI_API_KEY=your_openai_api_key_here
DEEPGRAM_API_KEY=your_deepgram_api_key_here

# Motia Configuration
MOTIA_PORT=3001
MOTIA_ENV=development

# Redis Configuration
REDIS_URL=redis://localhost:6379
```

### Backend Commands

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Generate TypeScript types
npm run generate-types

# Build for production
npm run build

# Start production server
npm run start

# Clean build artifacts
npm run clean
```

### Backend Structure

```
src/
├── flows/
│   └── reelflow-main.step.ts     # Main workflow orchestration
├── steps/
│   ├── submitVideo.step.ts       # API endpoint for video submission
│   ├── getJobStatus.step.ts      # API endpoint for status checking
│   ├── transcribeVideo.step.ts   # Deepgram transcription service
│   ├── analyzeMoments.step.ts    # AI moment analysis
│   ├── captionsInstagram.step.ts # Instagram caption generation
│   └── packageResults.step.ts    # Final result packaging
└── types.d.ts                    # TypeScript type definitions
```

### Backend Features

- **Event-Driven Architecture**: Each step emits/subscribes to events
- **State Management**: Redis-based coordination with 1-hour TTL
- **Type Safety**: Full Zod schemas and TypeScript throughout
- **Error Handling**: Graceful failures with retry mechanisms
- **Real-time Processing**: 30-60 second complete workflows
- **API Integration**: Perplexity AI + Deepgram services

## 🎨 Frontend Setup (Next.js)

### Frontend Environment

The frontend uses the same `.env.local` file but also needs:

```bash
# Frontend-specific variables (add to .env.local)
NEXT_PUBLIC_API_URL=http://localhost:3001
```

### Frontend Commands

```bash
# Navigate to frontend directory
cd reelflow-ui

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm run start

# Lint code
npm run lint
```

### Frontend Structure

```
reelflow-ui/
├── src/
│   ├── app/
│   │   ├── page.tsx              # Landing page with hero section
│   │   ├── layout.tsx            # Root layout with theme provider
│   │   ├── globals.css           # Global styles and animations
│   │   ├── repurpose/
│   │   │   └── page.tsx          # Main video submission interface
│   │   ├── results/
│   │   │   └── [jobId]/
│   │   │       └── page.tsx      # Results display with modular tabs
│   │   ├── history/
│   │   │   └── page.tsx          # Job history management
│   │   └── demo/
│   │       └── page.tsx          # Live demo page
│   ├── components/
│   │   └── results/              # Modular result components
│   │       ├── DraggableNode.tsx         # Interactive mind map nodes
│   │       ├── InteractiveMindMap.tsx    # Draggable workflow interface
│   │       ├── LanguageSelector.tsx      # Multi-language support
│   │       ├── ProcessingState.tsx       # Real-time processing status
│   │       ├── StatsOverview.tsx         # Content statistics display
│   │       ├── TabNavigation.tsx         # Results tab navigation
│   │       ├── TranscriptAnalyzer.tsx    # AI transcript analysis
│   │       ├── TranscriptSummary.tsx     # AI-powered content summary
│   │       ├── TranscriptTab.tsx         # Full transcript display
│   │       └── ViralMomentsTab.tsx       # 5 viral moments with scores
│   ├── types/
│   │   └── results.ts            # TypeScript type definitions
│   └── public/                   # Static assets
├── package.json                  # Frontend dependencies
└── tailwind.config.js           # Tailwind CSS configuration
```

### Frontend Features

- **Modern UI/UX**: Dark/light theme with smooth animations and gradient backgrounds
- **Responsive Design**: Mobile-first approach with Tailwind CSS
- **Real-time Updates**: Auto-polling for job status with progress indicators
- **Job History**: localStorage-based persistence with completion tracking
- **Interactive Results**: Tabbed interface with copy functionality
- **Theme Support**: System, light, and dark mode options
- **Modular Architecture**: Reusable components for better maintainability
- **Multi-language Support**: Translation capabilities for global content
- **AI-Powered Analysis**: 
  - Full transcript processing (no word limits)
  - 5 viral moments with detailed scoring (9.2/10 scale)
  - Content summary with sentiment analysis
  - Topic breakdown and actionable insights
- **Interactive Mind Map**: Draggable workflow interface for content visualization
- **Advanced Transcript Features**:
  - Unlimited transcript display
  - AI-powered viral moment detection
  - Platform-specific recommendations
  - Engagement prediction analytics

## 🏗️ Architecture

### Event-Driven Workflow

![ReelFlow Motia Workflow](reelflow-ui/public/reel-flow.png)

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

**Motia Workbench Visualization**: The screenshot above shows the complete event-driven workflow as visualized in Motia's workbench interface, demonstrating the orchestration of AI services for viral content generation.

### Modular Frontend Architecture

The frontend has been completely modularized for better maintainability and reusability:

**Core Components:**
- `InteractiveMindMap.tsx` - Draggable workflow interface with mind map visualization
- `TranscriptAnalyzer.tsx` - AI-powered transcript analysis with unlimited word processing
- `TranscriptSummary.tsx` - Content overview with sentiment analysis and topic breakdown
- `ViralMomentsTab.tsx` - 5 viral moments with detailed scoring and platform recommendations

**UI Components:**
- `DraggableNode.tsx` - Interactive nodes for the mind map interface
- `LanguageSelector.tsx` - Multi-language support with real-time translation
- `ProcessingState.tsx` - Real-time processing status with progress indicators
- `StatsOverview.tsx` - Content statistics and metrics display
- `TabNavigation.tsx` - Clean tab interface for result organization
- `TranscriptTab.tsx` - Full transcript display with copy functionality

**Benefits of Modular Architecture:**
- ✅ **Reusable Components** - Each component can be used independently
- ✅ **Better Maintainability** - Easier to update and debug individual features
- ✅ **Improved Testing** - Components can be tested in isolation
- ✅ **Cleaner Code** - Separation of concerns and single responsibility principle
- ✅ **Faster Development** - New features can be built using existing components

### Tech Stack

**Backend (Motia Framework):**
- **Motia** - Event-driven backend framework
- **TypeScript** - Type-safe development  
- **Zod** - Schema validation
- **Redis** - State management and job queuing
- **Perplexity.ai** - Content analysis and generation
- **Deepgram** - Multi-language audio transcription

**Frontend (Next.js):**
- **Next.js 15** - React framework with App Router
- **TypeScript** - Type-safe frontend development
- **Tailwind CSS** - Utility-first CSS framework
- **Lucide React** - Beautiful icon library
- **next-themes** - Theme management

### Motia Features Showcased
- ✅ **Real API Integration**: No mock data - uses Deepgram + Perplexity AI
- ✅ **Fast Processing**: Complete workflow in 30-60 seconds
- ✅ **Event-Driven**: Each step emits/subscribes properly  
- ✅ **Quality Focus**: One excellent platform vs multiple mediocre
- ✅ **Durable Workflows**: Retry individual steps, not entire pipeline
- ✅ **State Management**: Redis coordination with 1-hour TTL
- ✅ **Type Safety**: Full Zod schemas, TypeScript throughout

## 📊 API Documentation

### Submit Video for Processing
```bash
curl -X POST https://q5ewl2-hd8ryq.osif-s7qgcdsdrx.motia.cloud/api/reelflow/submit \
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
curl https://q5ewl2-hd8ryq.osif-s7qgcdsdrx.motia.cloud/api/reelflow/status/job_abc123

# Response includes progress, status, and results when completed
```

### Sample Output
```json
{
  "transcript": "Full video transcript with no word limits...",
  "moments": [
    {
      "start": "00:00:15",
      "end": "00:00:45", 
      "reason": "Strong hook - addresses viewer pain point with controversial statement",
      "content": "Here's what I wish someone told me when I started...",
      "viralScore": 9.2,
      "hookPotential": "Extremely High - Opens with controversial statement",
      "platform": "TikTok, Instagram Reels",
      "engagementPrediction": "85%+ completion rate, high shares"
    }
  ],
  "captions": {
    "instagram": [
      "Here's what I wish someone told me when I started creating content:\n\nMany creators struggle with posting regularly, but consistency is absolutely crucial for building an audience...\n\n#ContentCreator #InstagramReels #CreatorTips"
    ]
  },
  "stats": {
    "transcriptWordCount": 594,
    "momentsFound": 5,
    "captionsGenerated": { "instagram": 5 }
  },
  "analysis": {
    "mainTheme": "Content Creation and Social Media Strategy",
    "targetAudience": "Content creators, marketers, and social media professionals",
    "sentimentAnalysis": {
      "tone": "Professional and Motivational",
      "emotion": "Inspiring and Confident",
      "confidence": "92%"
    },
    "topicBreakdown": [
      { "topic": "Content Strategy", "percentage": 30, "relevance": "Very High" },
      { "topic": "Audience Understanding", "percentage": 25, "relevance": "High" }
    ]
  }
}
```

## 🎬 Live Demo

![ReelFlow Workflow](reelflow-ui/public/reel-flow.png)

**🎬 DEMO VIDEO**: https://youtu.be/yo9RZpZKYpc

**🌐 LIVE APPLICATION**: https://reel-flow-ui.vercel.app/

**Backend API**: https://q5ewl2-hd8ryq.osif-s7qgcdsdrx.motia.cloud

**🚀 Quick Test:**
1. **Open the live app**: Click the link above
2. **Paste a YouTube URL**: Try https://youtu.be/ui6UEWZU9Ko
3. **Get results**: 5 viral Instagram captions in 30-60 seconds!

**🔧 Development Setup:**
1. **Start the application** following the Quick Start guide
2. **Open the UI**: http://localhost:3000
3. **Try with a sample video**: Paste any YouTube URL
4. **Watch the magic**: Get 5 viral Instagram captions in 30-60 seconds
5. **View the workflow**: Check http://localhost:3001 for Motia Workbench

### Demo Features
- 🎯 **Complete Content Analysis** - Full transcript, viral moments, sentiment analysis
- 📱 **Mobile-responsive** dark/light theme UI with smooth animations
- 📊 **Comprehensive Results** - Captions, insights, topic breakdown, statistics
- 🔄 **Auto-polling** for seamless user experience with real-time updates
- 🧠 **AI Analysis Dashboard** - Interactive mind map with draggable workflow interface
- �  **Multi-language** support with real-time translation (12+ languages)
- 📈 **Viral Scoring** with detailed analytics and platform recommendations
- 🎨 **Modular Components** for better code organization and maintainability
- 📋 **Job History** with localStorage persistence and completion tracking
- 🎬 **Interactive Results** - Tabbed interface with copy functionality for all content

## 🚀 Deployment

### ✅ **PRODUCTION DEPLOYMENT COMPLETE**

**🌐 Frontend**: Deployed on Vercel  
- **URL**: https://reel-flow-ui.vercel.app/
- **Repository**: https://github.com/tosif121/reel-flow.git
- **Environment Variable**: `NEXT_PUBLIC_API_URL=https://q5ewl2-hd8ryq.osif-s7qgcdsdrx.motia.cloud`
- **Status**: ✅ Live and operational
- **Features**: Mobile-responsive, dark/light themes, real-time updates

**⚡ Backend**: Deployed on Motia Cloud  
- **URL**: https://q5ewl2-hd8ryq.osif-s7qgcdsdrx.motia.cloud
- **API Gateway**: https://q5ewl2-hd8ryq.osif-s7qgcdsdrx.motia.cloud/api/reelflow
- **Status**: ✅ Live and operational
- **Features**: Event-driven architecture, LemonFox + Perplexity AI integration

### Backend Deployment

**Environment Variables for Production:**
```bash
MODE=production
LEMONFOX_API_KEY=your_lemonfox_key
PERPLEXITY_API_KEY=your_perplexity_key
MOTIA_ENV=production
```

**Build and Deploy:**
```bash
npm run build
motia cloud deploy --api-key YOUR_MOTIA_API_KEY --project-name "reelflow-ai" --version-name "v1.0.3" --env-file .env.production
```

### Frontend Deployment

**Frontend Environment Variables for Production:**
```bash
NEXT_PUBLIC_API_URL=https://q5ewl2-hd8ryq.osif-s7qgcdsdrx.motia.cloud
```

**Deploy via Git Connection:**
1. Connect GitHub repository to Vercel
2. Set environment variable: `NEXT_PUBLIC_API_URL=https://q5ewl2-hd8ryq.osif-s7qgcdsdrx.motia.cloud`
3. Deploy automatically from main branch

### Recommended Hosting

- **Backend**: ✅ Motia Cloud (deployed)
- **Frontend**: ✅ Vercel (deployed)
- **Redis**: Managed by Motia Cloud

## 🏆 Why This Matters

- **Massive Problem**: Instagram creators struggle with caption creation and finding viral moments
- **Perfect Motia Showcase**: Event-driven architecture, fast processing, state management
- **Real Business Value**: Saves 2+ hours per video with AI-powered analysis
- **Production Ready**: Clean modular code, proper architecture, 30-60s processing
- **Advanced Features**: 
  - No word limits on transcript processing
  - 5 viral moments with detailed scoring and platform recommendations
  - AI-powered content analysis with sentiment and topic breakdown
  - Interactive draggable mind map interface
  - Multi-language support with real-time translation
- **Simple Demo**: Upload URL → Get comprehensive analysis + 5 viral captions instantly

## 🌐 **LIVE SYSTEM**

**🚀 ReelFlow AI is LIVE and ready to use!**

- **Frontend**: https://reel-flow-ui.vercel.app/
- **Backend**: https://q5ewl2-hd8ryq.osif-s7qgcdsdrx.motia.cloud
- **Status**: ✅ Fully operational with LemonFox + Perplexity AI integration
- **Performance**: 30-60 second complete workflows
- **Features**: Full transcript analysis, 5 viral moments, Instagram captions

**🎯 Ready for Production Use!**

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