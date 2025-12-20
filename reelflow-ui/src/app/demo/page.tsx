'use client';

import { useState, useEffect } from 'react';
import { useTheme } from 'next-themes';
import Link from 'next/link';
import {
  FileText,
  TrendingUp,
  Smartphone,
  Video,
  Clock,
  ArrowRight,
  Moon,
  Sun,
  Play,
  Zap,
  PlayCircle,
  Loader2,
} from 'lucide-react';

interface DemoResults {
  jobId: string;
  status: string;
  progress: number;
  message: string;
  results?: {
    transcript?: string;
    moments?: Array<{
      start: string;
      end: string;
      reason: string;
      content: string;
      viralScore: number;
    }>;
    captions?: {
      tiktok: string[];
      instagram: string[];
      youtube: string[];
    };
    blogPost?: string;
    stats?: {
      transcriptWordCount: number;
      momentsFound: number;
      captionsGenerated: {
        tiktok: number;
        instagram: number;
        youtube: number;
      };
      blogWordCount: number;
    };
  };
}

export default function DemoPage() {
  const [mounted, setMounted] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [demoResults, setDemoResults] = useState<DemoResults | null>(null);
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const isDark = theme === 'dark';

  const runDemo = async () => {
    setIsProcessing(true);
    setDemoResults(null);

    try {
      // Submit demo video
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/reelflow/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
          title: 'Content Creation Masterclass',
          description: 'Learn the essential strategies for successful content creation',
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit video');
      }

      // Poll for results
      pollDemoStatus(data.jobId);
    } catch (error) {
      console.error('Demo failed:', error);
      setIsProcessing(false);
    }
  };

  const pollDemoStatus = async (jobId: string) => {
    const poll = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/reelflow/status/${jobId}`);
        const status: DemoResults = await response.json();

        setDemoResults(status);

        if (status.status === 'completed' || status.status === 'failed') {
          setIsProcessing(false);
          return;
        }

        setTimeout(poll, 2000);
      } catch (err) {
        console.error('Failed to fetch demo status:', err);
        setTimeout(poll, 5000);
      }
    };

    poll();
  };

  return (
    <div className={`min-h-screen transition-colors duration-500 ${isDark ? 'bg-gray-950' : 'bg-gray-50'}`}>
      {/* Animated Grid Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className={`absolute inset-0 ${isDark ? 'opacity-20' : 'opacity-30'}`}>
          <div
            className={`absolute inset-0 animate-grid-move ${
              isDark
                ? 'bg-[linear-gradient(rgba(168,85,247,0.15)_1px,transparent_1px),linear-gradient(90deg,rgba(168,85,247,0.15)_1px,transparent_1px)]'
                : 'bg-[linear-gradient(rgba(139,92,246,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(139,92,246,0.1)_1px,transparent_1px)]'
            }`}
            style={{ backgroundSize: '80px 80px' }}
          ></div>
        </div>
      </div>

      {/* Gradient Orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div
          className={`absolute top-0 -left-40 w-80 h-80 ${
            isDark ? 'bg-purple-600' : 'bg-purple-400'
          } rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob`}
        ></div>
        <div
          className={`absolute top-0 -right-40 w-80 h-80 ${
            isDark ? 'bg-blue-600' : 'bg-blue-400'
          } rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000`}
        ></div>
        <div
          className={`absolute -bottom-40 left-1/2 w-80 h-80 ${
            isDark ? 'bg-pink-600' : 'bg-pink-400'
          } rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000`}
        ></div>
      </div>

      {/* Content */}
      <div className="relative">
        {/* Theme Toggle */}
        <div className="absolute top-6 right-6 z-50">
          <button
            onClick={() => setTheme(isDark ? 'light' : 'dark')}
            className={`p-3 rounded-2xl backdrop-blur-xl border transition-all duration-300 hover:scale-110 ${
              isDark
                ? 'bg-white/5 border-white/10 text-yellow-400 hover:bg-white/10'
                : 'bg-gray-900/5 border-gray-900/10 text-purple-600 hover:bg-gray-900/10'
            }`}
          >
            {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
        </div>

        {/* Header */}
        <header className="relative pt-24 pb-8 px-6">
          <div className="max-w-6xl mx-auto">
            <Link
              href="/"
              className={`flex items-center gap-2 mb-6 transition-colors duration-300 ${
                isDark ? 'text-purple-400 hover:text-purple-300' : 'text-purple-600 hover:text-purple-500'
              }`}
            >
              <ArrowRight className="w-4 h-4 rotate-180" />
              Back to Home
            </Link>

            <div className="text-center mb-12">
              <div
                className={`inline-flex items-center gap-2 px-6 py-3 rounded-full mb-6 backdrop-blur-xl border transition-all duration-300 ${
                  isDark
                    ? 'bg-blue-500/10 border-blue-500/20 text-blue-300'
                    : 'bg-blue-100 border-blue-200 text-blue-700'
                }`}
              >
                <Play className="w-4 h-4" />
                <span className="text-sm font-medium">Live Demo</span>
              </div>

              <h1
                className={`text-5xl md:text-6xl font-bold mb-4 leading-tight ${
                  isDark ? 'text-white' : 'text-gray-900'
                }`}
              >
                See AI in
                <span className="bg-linear-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent animate-gradient">
                  Action
                </span>
              </h1>

              <p className={`text-lg md:text-xl ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                Real example of ReelFlow AI transforming a video
              </p>
            </div>
          </div>
        </header>

        {/* Sample Input */}
        <div className="max-w-4xl mx-auto px-6 mb-12">
          <div
            className={`p-8 rounded-3xl backdrop-blur-xl border transition-all duration-300 ${
              isDark ? 'bg-white/5 border-white/10' : 'bg-white/80 border-gray-200 shadow-xl'
            }`}
          >
            <h2 className={`text-2xl font-bold mb-6 text-center ${isDark ? 'text-white' : 'text-gray-900'}`}>
              Sample Input
            </h2>
            <div
              className={`p-6 rounded-2xl border mb-6 ${
                isDark ? 'bg-black/50 border-gray-800' : 'bg-gray-50 border-gray-200'
              }`}
            >
              <div className="flex items-center gap-3 mb-4">
                <Video className={isDark ? 'text-red-400' : 'text-red-600'} />
                <p className={`font-mono text-sm break-all ${isDark ? 'text-purple-400' : 'text-purple-600'}`}>
                  https://www.youtube.com/watch?v=dQw4w9WgXcQ
                </p>
              </div>
              <p className={`${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                <strong>Title:</strong> "Content Creation Masterclass"
              </p>
            </div>

            <div className="text-center">
              {!isProcessing && !demoResults && (
                <button
                  onClick={runDemo}
                  className="group px-8 py-4 bg-linear-to-r from-purple-600 to-pink-600 text-white rounded-2xl font-semibold text-lg transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/50 flex items-center justify-center gap-2 mx-auto"
                >
                  <Play className="w-5 h-5" />
                  Run Live Demo
                </button>
              )}

              {isProcessing && (
                <div className="flex items-center justify-center gap-3">
                  <Loader2 className={`w-6 h-6 animate-spin ${isDark ? 'text-purple-400' : 'text-purple-600'}`} />
                  <span className={`${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                    {demoResults?.message || 'Processing video...'}
                  </span>
                </div>
              )}

              {demoResults && (
                <div className="space-y-4">
                  <div
                    className={`flex items-center justify-center gap-2 ${
                      demoResults.status === 'completed'
                        ? 'text-green-500'
                        : demoResults.status === 'failed'
                        ? 'text-red-500'
                        : isDark
                        ? 'text-purple-400'
                        : 'text-purple-600'
                    }`}
                  >
                    <Clock className="w-5 h-5" />
                    <span>Progress: {demoResults.progress}%</span>
                  </div>

                  {demoResults.status === 'completed' && demoResults.results && (
                    <Link
                      href={`/results/${demoResults.jobId}`}
                      className="inline-block px-6 py-3 bg-linear-to-r from-green-500 to-blue-500 text-white rounded-xl font-semibold transition-all duration-300 hover:scale-105"
                    >
                      View Full Results
                    </Link>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Info Section */}
        <div className="max-w-4xl mx-auto px-6 pb-16 text-center">
          <h3 className={`text-2xl font-bold mb-6 ${isDark ? 'text-white' : 'text-gray-900'}`}>What You'll Get</h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { title: 'Full Transcript', desc: '2,500+ words with timestamps', color: 'purple', icon: FileText },
              { title: 'Viral Moments', desc: 'Top 10 engaging segments', color: 'pink', icon: TrendingUp },
              { title: 'Platform Captions', desc: 'TikTok, Instagram, YouTube', color: 'blue', icon: Smartphone },
              { title: 'SEO Blog Post', desc: '3,000+ word article', color: 'green', icon: FileText },
            ].map((item, i) => {
              const Icon = item.icon;
              return (
                <div
                  key={i}
                  className={`p-6 rounded-2xl backdrop-blur-xl border transition-all duration-300 hover:scale-105 ${
                    isDark
                      ? 'bg-white/5 border-white/10 hover:bg-white/10'
                      : 'bg-white/80 border-gray-200 hover:border-gray-300 shadow-lg hover:shadow-xl'
                  }`}
                >
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 mx-auto ${
                      isDark ? `bg-${item.color}-500/10` : `bg-${item.color}-100`
                    }`}
                  >
                    <Icon className={`w-6 h-6 ${isDark ? `text-${item.color}-400` : `text-${item.color}-600`}`} />
                  </div>
                  <h4 className={`font-bold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>{item.title}</h4>
                  <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* CTA */}
        <div className="text-center pb-16">
          <Link
            href="/repurpose"
            className="group px-8 py-5 bg-linear-to-r from-purple-600 to-pink-600 text-white rounded-2xl font-bold text-lg transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/50 flex items-center justify-center gap-3 mx-auto"
          >
            <Zap className="w-5 h-5" />
            Try It With Your Video
            <ArrowRight className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>

        {/* Footer */}
        <footer className={`relative py-12 px-6 border-t ${isDark ? 'border-white/10' : 'border-gray-200'}`}>
          <div className="max-w-5xl mx-auto text-center">
            <p className={`mb-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              Powered by Motia Framework • Built for Creators
            </p>
            <p className={`text-sm ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
              © {new Date().getFullYear()} ReelFlow AI
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
