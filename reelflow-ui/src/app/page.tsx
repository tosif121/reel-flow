'use client';
import { useEffect, useState } from 'react';
import { useTheme } from 'next-themes';
import Link from 'next/link';
import {
  Sparkles,
  Clock,
  Zap,
  DollarSign,
  Play,
  ArrowRight,
  Mic,
  Brain,
  Smartphone,
  Moon,
  Sun,
  History as HistoryIcon,
} from 'lucide-react';

export default function HomePage() {
  const [mounted, setMounted] = useState(false);
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const isDark = theme === 'dark';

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
        <header className="relative pt-24 pb-16 px-6">
          <div className="max-w-5xl mx-auto text-center">
            <div
              className={`inline-flex items-center gap-2 px-6 py-3 rounded-full mb-8 backdrop-blur-xl border transition-all duration-300 ${
                isDark
                  ? 'bg-purple-500/10 border-purple-500/20 text-purple-300'
                  : 'bg-purple-100 border-purple-200 text-purple-700'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span className="text-sm font-medium">ReelFlow AI</span>
            </div>

            <h1
              className={`text-6xl md:text-7xl font-bold mb-6 leading-tight ${isDark ? 'text-white' : 'text-gray-900'}`}
            >
              Complete AI-powered
              <span className="bg-linear-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent animate-gradient">
                content analysis
              </span>
              platform
            </h1>

            <p className={`text-xl md:text-2xl mb-12 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              YouTube videos → Full transcripts → Viral moments → Instagram captions → Content insights
            </p>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12 max-w-4xl mx-auto">
              {[
                { icon: Clock, value: '30-60s', label: 'Complete Analysis', color: 'purple' },
                { icon: Zap, value: '12+ Features', label: 'AI-Powered Tools', color: 'pink' },
                { icon: DollarSign, value: '2+ Hours', label: 'Time Saved Per Video', color: 'blue' },
              ].map((stat, i) => (
                <div
                  key={i}
                  className={`group p-8 rounded-3xl backdrop-blur-xl border transition-all duration-300 hover:scale-105 ${
                    isDark
                      ? 'bg-white/5 border-white/10 hover:bg-white/10'
                      : 'bg-white/80 border-gray-200 hover:border-gray-300 shadow-lg hover:shadow-xl'
                  }`}
                >
                  <div
                    className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-4 mx-auto transition-transform duration-300 group-hover:rotate-12 ${
                      isDark ? `bg-${stat.color}-500/10` : `bg-${stat.color}-100`
                    }`}
                  >
                    <stat.icon className={`w-7 h-7 ${isDark ? `text-${stat.color}-400` : `text-${stat.color}-600`}`} />
                  </div>
                  <div className={`text-3xl font-bold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    {stat.value}
                  </div>
                  <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{stat.label}</div>
                </div>
              ))}
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-20">
              <Link
                href="/repurpose"
                className="group px-8 py-4 bg-linear-to-r from-purple-600 to-pink-600 text-white rounded-2xl font-semibold text-lg transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/50 flex items-center justify-center gap-2"
              >
                Start Repurposing
                <ArrowRight className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
              <Link
                href="/demo"
                className={`group px-8 py-4 rounded-2xl font-semibold text-lg backdrop-blur-xl border transition-all duration-300 hover:scale-105 flex items-center justify-center gap-2 ${
                  isDark
                    ? 'bg-white/5 border-white/10 text-white hover:bg-white/10'
                    : 'bg-gray-900/5 border-gray-300 text-gray-900 hover:bg-gray-900/10'
                }`}
              >
                <Play className="w-5 h-5" />
                View Demo
              </Link>
              <Link
                href="/history"
                className={`group px-8 py-4 rounded-2xl font-semibold text-lg backdrop-blur-xl border transition-all duration-300 hover:scale-105 flex items-center justify-center gap-2 ${
                  isDark
                    ? 'bg-white/5 border-white/10 text-white hover:bg-white/10'
                    : 'bg-gray-900/5 border-gray-300 text-gray-900 hover:bg-gray-900/10'
                }`}
              >
                <HistoryIcon className="w-5 h-5" />
                View History
              </Link>
            </div>

            {/* Features */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 container mx-auto">
              {[
                {
                  icon: Mic,
                  title: 'Full Transcription',
                  desc: 'Complete transcripts with 12+ language support',
                  color: 'purple',
                },
                { 
                  icon: Brain, 
                  title: '5 Viral Moments', 
                  desc: 'AI identifies highest-potential segments with scoring', 
                  color: 'pink' 
                },
                {
                  icon: Smartphone,
                  title: 'Instagram Captions',
                  desc: '5 viral-ready captions with strategic hashtags',
                  color: 'blue',
                },
                {
                  icon: Zap,
                  title: 'Content Insights',
                  desc: 'Sentiment analysis, topic breakdown, translations',
                  color: 'green',
                },
              ].map((feature, i) => (
                <div
                  key={i}
                  className={`group p-8 rounded-3xl backdrop-blur-xl border transition-all duration-300 hover:scale-105 ${
                    isDark
                      ? 'bg-white/5 border-white/10 hover:bg-white/10'
                      : 'bg-white/80 border-gray-200 hover:border-gray-300 shadow-lg hover:shadow-xl'
                  }`}
                >
                  <div
                    className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-6 mx-auto transition-all duration-300 group-hover:rotate-12 group-hover:scale-110 ${
                      isDark ? `bg-${feature.color}-500/10` : `bg-${feature.color}-100`
                    }`}
                  >
                    <feature.icon
                      className={`w-8 h-8 ${isDark ? `text-${feature.color}-400` : `text-${feature.color}-600`}`}
                    />
                  </div>
                  <h3 className={`text-xl font-bold mb-3 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    {feature.title}
                  </h3>
                  <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </header>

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
