'use client';

import { useState, useEffect } from 'react';
import { useTheme } from 'next-themes';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  Sparkles,
  FileText,
  TrendingUp,
  Smartphone,
  Copy,
  Check,
  Loader2,
  AlertCircle,
  ArrowRight,
  Zap,
  Moon,
  Sun,
} from 'lucide-react';

interface JobResults {
  jobId: string
  status: string
  progress?: number
  message?: string
  results?: {
    transcript?: string
    moments?: Array<{
      start: string
      end: string
      reason: string
      content: string
      viralScore: number
    }>
    captions?: {
      instagram: Array<string | {caption: string}>
    }
    stats?: {
      transcriptWordCount: number
      momentsFound: number
      captionsGenerated: {
        instagram: number
      }
    }
  }
}

export default function ResultsPage() {
  const [mounted, setMounted] = useState(false);
  const [results, setResults] = useState<JobResults | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('overview');
  const [copiedStates, setCopiedStates] = useState<{[key: string]: boolean}>({});
  const { theme, setTheme } = useTheme();
  const params = useParams();
  const jobId = params.jobId as string;

  useEffect(() => {
    setMounted(true);
    if (jobId) {
      fetchResults();
    }
  }, [jobId]);

  const fetchResults = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/reelflow/status/${jobId}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch results');
      }
      
      const data = await response.json();
      setResults(data);
      setLoading(false);

      // If job is still processing, poll every 1 second for faster updates
      if (data.status !== 'completed' && data.status !== 'failed') {
        setTimeout(fetchResults, 1000);
      } else if (data.status === 'completed') {
        // Update job history with completion
        const jobHistory = JSON.parse(localStorage.getItem('reelflow_history') || '[]');
        const updatedHistory = jobHistory.map((job: any) => 
          job.jobId === jobId ? { ...job, status: 'completed', completedAt: new Date().toISOString() } : job
        );
        localStorage.setItem('reelflow_history', JSON.stringify(updatedHistory));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedStates({...copiedStates, [key]: true});
    setTimeout(() => {
      setCopiedStates({...copiedStates, [key]: false});
    }, 2000);
  };

  if (!mounted) return null;

  const isDark = theme === 'dark';

  // Don't show loading screen, let the main component handle it

  if (error || !results) {
    return (
      <div className={`min-h-screen flex items-center justify-center transition-colors duration-500 ${isDark ? 'bg-gray-950' : 'bg-gray-50'}`}>
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <p className="text-red-400 mb-4">{error || 'Results not found'}</p>
          <Link href="/repurpose" className="text-purple-400 hover:text-purple-300">
            ← Back to Repurpose
          </Link>
        </div>
      </div>
    );
  }

  // Determine if we should show processing or results
  const isProcessing = loading || !results || results.status !== 'completed' || !results.results;
  const data = results?.results;

  return (
    <div className={`min-h-screen transition-colors duration-500 ${isDark ? 'bg-gray-950' : 'bg-gray-50'}`}>
      {/* Animated Grid Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className={`absolute inset-0 ${isDark ? 'opacity-20' : 'opacity-30'}`}>
          <div className={`absolute inset-0 animate-grid-move ${
            isDark 
              ? 'bg-[linear-gradient(rgba(168,85,247,0.15)_1px,transparent_1px),linear-gradient(90deg,rgba(168,85,247,0.15)_1px,transparent_1px)]' 
              : 'bg-[linear-gradient(rgba(139,92,246,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(139,92,246,0.1)_1px,transparent_1px)]'
          }`} style={{ backgroundSize: '80px 80px' }}></div>
        </div>
      </div>

      {/* Gradient Orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className={`absolute top-0 -left-40 w-80 h-80 ${isDark ? 'bg-purple-600' : 'bg-purple-400'} rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob`}></div>
        <div className={`absolute top-0 -right-40 w-80 h-80 ${isDark ? 'bg-blue-600' : 'bg-blue-400'} rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000`}></div>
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
              href="/repurpose"
              className={`flex items-center gap-2 mb-6 transition-colors duration-300 ${
                isDark ? 'text-purple-400 hover:text-purple-300' : 'text-purple-600 hover:text-purple-500'
              }`}
            >
              <ArrowRight className="w-4 h-4 rotate-180" />
              Back to Repurpose
            </Link>

            <div className="text-center mb-12">
              {isProcessing ? (
                <div className={`inline-flex items-center gap-2 px-6 py-3 rounded-full mb-6 backdrop-blur-xl border transition-all duration-300 ${
                  isDark 
                    ? 'bg-yellow-500/10 border-yellow-500/20 text-yellow-300' 
                    : 'bg-yellow-100 border-yellow-200 text-yellow-700'
                }`}>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span className="text-sm font-medium">Processing Content</span>
                </div>
              ) : (
                <div className={`inline-flex items-center gap-2 px-6 py-3 rounded-full mb-6 backdrop-blur-xl border transition-all duration-300 ${
                  isDark 
                    ? 'bg-green-500/10 border-green-500/20 text-green-300' 
                    : 'bg-green-100 border-green-200 text-green-700'
                }`}>
                  <Sparkles className="w-4 h-4" />
                  <span className="text-sm font-medium">Reel Package Ready</span>
                </div>
              )}

              {isProcessing ? (
                <>
                  <h1 className={`text-5xl md:text-6xl font-bold mb-4 leading-tight ${
                    isDark ? 'text-white' : 'text-gray-900'
                  }`}>
                    Processing Your{' '}
                    <span className="bg-linear-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent animate-gradient">
                      Content
                    </span>
                  </h1>

                  <p className={`text-lg md:text-xl mb-4 ${
                    isDark ? 'text-gray-400' : 'text-gray-600'
                  }`}>
                    AI is analyzing your video and generating captions
                  </p>

                  <p className={`text-sm mb-6 ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                    Job ID: {jobId}
                  </p>

                  {results?.progress && (
                    <div className="max-w-md mx-auto mb-6">
                      <div className={`flex justify-between text-sm mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                        <span>{results.message || 'Processing...'}</span>
                        <span className="font-bold">{results.progress}%</span>
                      </div>
                      <div className={`w-full rounded-full h-2 ${isDark ? 'bg-gray-800' : 'bg-gray-200'}`}>
                        <div
                          className="h-2 bg-linear-to-r from-purple-600 to-pink-600 transition-all duration-500 rounded-full"
                          style={{ width: `${results.progress}%` }}
                        ></div>
                      </div>
                    </div>
                  )}

                  <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                    This usually takes 30-60 seconds. The page will update automatically.
                  </p>
                </>
              ) : (
                <>
                  <h1 className={`text-5xl md:text-6xl font-bold mb-4 leading-tight ${
                    isDark ? 'text-white' : 'text-gray-900'
                  }`}>
                    Your Content is{' '}
                    <span className="bg-linear-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent animate-gradient">
                      Ready
                    </span>
                  </h1>

                  <p className={`text-lg md:text-xl ${
                    isDark ? 'text-gray-400' : 'text-gray-600'
                  }`}>
                    Successfully repurposed into multiple formats
                  </p>
                </>
              )}
            </div>

            {/* Stats Overview */}
            {!isProcessing && data?.stats && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12 max-w-4xl mx-auto">
                {[
                  { value: data.stats.transcriptWordCount, label: 'Words Transcribed', icon: FileText, color: 'purple' },
                  { value: data.stats.momentsFound, label: 'Viral Moments', icon: TrendingUp, color: 'pink' },
                  { value: data.stats.captionsGenerated.instagram, label: 'Instagram Captions', icon: Smartphone, color: 'blue' }
                ].map((stat, i) => {
                  const Icon = stat.icon;
                  return (
                    <div
                      key={i}
                      className={`group p-8 rounded-3xl backdrop-blur-xl border transition-all duration-300 hover:scale-105 text-center ${
                        isDark 
                          ? 'bg-white/5 border-white/10 hover:bg-white/10' 
                          : 'bg-white/80 border-gray-200 hover:border-gray-300 shadow-lg hover:shadow-xl'
                      }`}
                    >
                      <Icon className={`w-8 h-8 mx-auto mb-4 ${
                        isDark ? `text-${stat.color}-400` : `text-${stat.color}-600`
                      }`} />
                      <div className={`text-4xl font-bold mb-2 ${
                        isDark ? `text-${stat.color}-400` : `text-${stat.color}-600`
                      }`}>
                        {stat.value}
                      </div>
                      <div className={`text-base font-medium ${
                        isDark ? 'text-gray-300' : 'text-gray-700'
                      }`}>
                        {stat.label}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </header>

        {/* Tab Navigation */}
        {!isProcessing && (
          <div className="max-w-6xl mx-auto px-6 mb-8">
            <div className="flex flex-wrap gap-3 justify-center">
              {[
                { id: 'overview', label: 'Overview', icon: Sparkles },
                { id: 'transcript', label: 'Transcript', icon: FileText },
                { id: 'moments', label: 'Viral Moments', icon: TrendingUp },
                { id: 'captions', label: 'Instagram Captions', icon: Smartphone }
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-medium transition-all duration-300 ${
                      activeTab === tab.id
                        ? isDark
                          ? 'bg-linear-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-purple-500/50'
                          : 'bg-linear-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-purple-500/30'
                        : isDark
                          ? 'bg-white/5 border border-white/10 text-gray-300 hover:bg-white/10'
                          : 'bg-white/80 border border-gray-200 text-gray-700 hover:bg-white shadow-sm'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab Content */}
        {!isProcessing && (
          <div className="max-w-6xl mx-auto px-6 pb-16">
          {activeTab === 'overview' && (
            <div className="grid md:grid-cols-3 gap-6">
              {[
                { title: 'Full Transcript', desc: `Complete video transcript with ${data.stats?.transcriptWordCount} words`, tab: 'transcript', icon: FileText, color: 'purple' },
                { title: 'Viral Moments', desc: `${data.stats?.momentsFound} high-impact moments identified by AI`, tab: 'moments', icon: TrendingUp, color: 'pink' },
                { title: 'Instagram Captions', desc: `${data.stats?.captionsGenerated?.instagram || 5} viral-ready captions for maximum engagement`, tab: 'captions', icon: Smartphone, color: 'blue' }
              ].map((card, i) => {
                const Icon = card.icon;
                return (
                  <div
                    key={i}
                    className={`group p-8 rounded-3xl backdrop-blur-xl border transition-all duration-300 hover:scale-105 cursor-pointer ${
                      isDark 
                        ? 'bg-white/5 border-white/10 hover:bg-white/10' 
                        : 'bg-white/80 border-gray-200 hover:border-gray-300 shadow-lg hover:shadow-xl'
                    }`}
                    onClick={() => setActiveTab(card.tab)}
                  >
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-4 transition-transform duration-300 group-hover:rotate-12 ${
                      isDark ? `bg-${card.color}-500/10` : `bg-${card.color}-100`
                    }`}>
                      <Icon className={`w-7 h-7 ${
                        isDark ? `text-${card.color}-400` : `text-${card.color}-600`
                      }`} />
                    </div>
                    <h3 className={`text-xl font-bold mb-3 ${
                      isDark ? 'text-white' : 'text-gray-900'
                    }`}>
                      {card.title}
                    </h3>
                    <p className={`text-sm mb-4 ${
                      isDark ? 'text-gray-400' : 'text-gray-600'
                    }`}>
                      {card.desc}
                    </p>
                    <div className={`flex items-center gap-2 text-sm font-medium ${
                      isDark ? `text-${card.color}-400` : `text-${card.color}-600`
                    }`}>
                      View Details
                      <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === 'transcript' && data?.transcript && (
            <div className={`p-8 rounded-3xl backdrop-blur-xl border ${
              isDark ? 'bg-white/5 border-white/10' : 'bg-white/80 border-gray-200 shadow-xl'
            }`}>
              <div className="flex justify-between items-center mb-6">
                <h3 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  Full Transcript
                </h3>
                <button
                  onClick={() => copyToClipboard(data?.transcript || '', 'transcript')}
                  className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-xl hover:bg-purple-500 transition-all duration-300"
                >
                  {copiedStates['transcript'] ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copiedStates['transcript'] ? 'Copied!' : 'Copy'}
                </button>
              </div>
              <div className={`p-6 rounded-2xl border max-h-96 overflow-y-auto ${
                isDark ? 'bg-black/50 border-gray-800' : 'bg-gray-50 border-gray-200'
              }`}>
                <p className={`whitespace-pre-wrap ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  {data?.transcript}
                </p>
              </div>
            </div>
          )}

          {activeTab === 'moments' && data?.moments && (
            <div className="space-y-6">
              {data?.moments?.map((moment, index) => (
                <div
                  key={index}
                  className={`p-8 rounded-3xl backdrop-blur-xl border transition-all duration-300 hover:scale-[1.02] ${
                    isDark ? 'bg-white/5 border-white/10' : 'bg-white/80 border-gray-200 shadow-xl'
                  }`}
                >
                  <div className="flex justify-between items-start mb-4">
                    <span className={`px-4 py-2 rounded-xl font-mono text-sm ${
                      isDark ? 'bg-purple-500/10 text-purple-400' : 'bg-purple-100 text-purple-700'
                    }`}>
                      {moment.start} - {moment.end}
                    </span>
                    <span className={`px-4 py-2 rounded-xl text-sm font-bold ${
                      isDark ? 'bg-green-500/10 text-green-400' : 'bg-green-100 text-green-700'
                    }`}>
                      Score: {moment.viralScore}
                    </span>
                  </div>
                  <p className={`text-lg mb-4 ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>
                    {moment.content}
                  </p>
                  <div className={`p-4 rounded-2xl ${
                    isDark ? 'bg-pink-500/10 border border-pink-500/20' : 'bg-pink-50 border border-pink-200'
                  }`}>
                    <p className={`text-sm ${isDark ? 'text-pink-300' : 'text-pink-700'}`}>
                      <strong>Why it's viral:</strong> {moment.reason}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'captions' && data?.captions && (
            <div className="grid md:grid-cols-1 gap-6 max-w-4xl mx-auto">
              {[
                { platform: 'Instagram', captions: data.captions.instagram, color: 'pink', icon: Smartphone }
              ].filter(platform => platform.captions && platform.captions.length > 0).map((platform, i) => {
                const Icon = platform.icon;
                return (
                  <div
                    key={i}
                    className={`p-6 rounded-3xl backdrop-blur-xl border ${
                      isDark ? 'bg-white/5 border-white/10' : 'bg-white/80 border-gray-200 shadow-xl'
                    }`}
                  >
                    <div className="flex justify-between items-center mb-6">
                      <div className="flex items-center gap-2">
                        <Icon className={`w-5 h-5 ${
                          isDark ? `text-${platform.color}-400` : `text-${platform.color}-600`
                        }`} />
                        <h3 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                          {platform.platform}
                        </h3>
                      </div>
                      <button
                        onClick={() => {
                          const allCaptions = platform.captions.map(captionData => 
                            typeof captionData === 'string' 
                              ? captionData 
                              : typeof captionData === 'object' && captionData && 'caption' in captionData
                                ? (captionData as any).caption
                                : String(captionData)
                          ).join('\n\n---\n\n');
                          copyToClipboard(allCaptions, `${platform.platform}-all`);
                        }}
                        className={`p-2 rounded-xl transition-all duration-300 ${
                          copiedStates[`${platform.platform}-all`]
                            ? 'bg-green-600 text-white'
                            : `bg-${platform.color}-600 text-white hover:bg-${platform.color}-500`
                        }`}
                      >
                        {copiedStates[`${platform.platform}-all`] ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                    <div className="space-y-4">
                      {platform.captions.map((captionData, idx) => {
                        // Handle both string and object formats defensively
                        const captionText = typeof captionData === 'string' 
                          ? captionData 
                          : typeof captionData === 'object' && captionData && 'caption' in captionData
                            ? (captionData as any).caption
                            : String(captionData);
                        
                        return (
                          <div
                            key={idx}
                            className={`p-4 rounded-2xl border ${
                              isDark ? 'bg-black/50 border-gray-800' : 'bg-gray-50 border-gray-200'
                            }`}
                          >
                            <p className={`text-sm whitespace-pre-wrap ${
                              isDark ? 'text-gray-300' : 'text-gray-700'
                            }`}>
                              {captionText}
                            </p>
                            <div className="mt-3 flex justify-end">
                              <button
                                onClick={() => copyToClipboard(captionText, `caption-${idx}`)}
                                className={`p-2 rounded-lg transition-all duration-300 ${
                                  copiedStates[`caption-${idx}`]
                                    ? 'bg-green-600 text-white'
                                    : `bg-${platform.color}-600 text-white hover:bg-${platform.color}-500`
                                }`}
                              >
                                {copiedStates[`caption-${idx}`] ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

            {/* Action Buttons */}
            <div className="text-center mt-12 space-y-4">
              <Link
                href="/repurpose"
                className="group px-8 py-5 bg-linear-to-r from-purple-600 to-pink-600 text-white rounded-2xl font-bold text-lg transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/50 flex items-center justify-center gap-3 mx-auto"
              >
                <Zap className="w-5 h-5" />
                Process Another Video
                <ArrowRight className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
              <div className={`text-sm ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                Job ID: {jobId}
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <footer className={`relative py-12 px-6 border-t ${
          isDark ? 'border-white/10' : 'border-gray-200'
        }`}>
          <div className="max-w-5xl mx-auto text-center">
            <p className={`mb-2 ${
              isDark ? 'text-gray-400' : 'text-gray-600'
            }`}>
              Powered by Motia Framework • Built for Creators
            </p>
            <p className={`text-sm ${
              isDark ? 'text-gray-500' : 'text-gray-500'
            }`}>
              © {new Date().getFullYear()} ReelFlow AI
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}