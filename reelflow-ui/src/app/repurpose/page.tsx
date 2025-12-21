'use client';

import { useState, useEffect } from 'react';
import { useTheme } from 'next-themes';
import Link from 'next/link';
import {
  Sparkles,
  Moon,
  Sun,
  Video,
  Upload,
  Loader2,
  XCircle,
  ArrowRight,
  FileText,
  History,
  Clock,
  CheckCircle,
  AlertCircle,
  Trash2,
  ExternalLink,
} from 'lucide-react';

export default function RepurposePage() {
  const [mounted, setMounted] = useState(false);
  const [videoUrl, setVideoUrl] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [jobHistory, setJobHistory] = useState<any[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    setMounted(true);
    // Load job history from localStorage
    const history = JSON.parse(localStorage.getItem('reelflow_history') || '[]');
    setJobHistory(history);
  }, []);

  const handleSubmit = async () => {
    if (!videoUrl) return;

    setIsSubmitting(true);
    setError('');

    try {
      // Use localhost:3001 as default API URL
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      
      const response = await fetch(`${apiUrl}/api/reelflow/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          videoUrl,
          title: title || undefined,
          description: description || undefined,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Network error' }));
        throw new Error(errorData.error || `Server error: ${response.status}`);
      }

      const data = await response.json();

      // Verify the job was created by checking status immediately
      const statusResponse = await fetch(`${apiUrl}/api/reelflow/status/${data.jobId}`);
      if (!statusResponse.ok) {
        throw new Error('Job created but status check failed');
      }

      // Store job in history
      const jobHistory = JSON.parse(localStorage.getItem('reelflow_history') || '[]');
      const newJob = {
        jobId: data.jobId,
        videoUrl,
        title: title || 'Untitled Video',
        submittedAt: new Date().toISOString(),
        status: 'processing'
      };
      jobHistory.unshift(newJob);
      // Keep only last 10 jobs
      if (jobHistory.length > 10) {
        jobHistory.splice(10);
      }
      localStorage.setItem('reelflow_history', JSON.stringify(jobHistory));
      setJobHistory(jobHistory); // Update state to show new job immediately

      // Clear form
      setVideoUrl('');
      setTitle('');
      setDescription('');

      // Redirect to results page with a small delay to ensure job is ready
      setTimeout(() => {
        window.location.href = `/results/${data.jobId}`;
      }, 1000);
      
    } catch (err) {
      console.error('Submit error:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to submit video. Please check your connection and try again.';
      setError(errorMessage);
      setIsSubmitting(false);
    }
  };



  const clearHistory = () => {
    localStorage.removeItem('reelflow_history');
    setJobHistory([]);
  };

  const deleteHistoryItem = (jobId: string) => {
    const updatedHistory = jobHistory.filter(job => job.jobId !== jobId);
    localStorage.setItem('reelflow_history', JSON.stringify(updatedHistory));
    setJobHistory(updatedHistory);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-400" />;
      case 'processing':
        return <Clock className="w-4 h-4 text-yellow-400" />;
      case 'failed':
        return <AlertCircle className="w-4 h-4 text-red-400" />;
      default:
        return <Clock className="w-4 h-4 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'text-green-400';
      case 'processing':
        return 'text-yellow-400';
      case 'failed':
        return 'text-red-400';
      default:
        return 'text-gray-400';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent, action: () => void) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      action();
    }
  };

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
        <header className="relative pt-24 pb-8 px-6">
          <div className="max-w-5xl mx-auto text-center">
            <div className="flex items-center justify-center gap-6 mb-6">
              <Link
                href="/"
                className={`flex items-center gap-2 transition-colors duration-300 ${
                  isDark ? 'text-purple-400 hover:text-purple-300' : 'text-purple-600 hover:text-purple-500'
                }`}
              >
                <ArrowRight className="w-4 h-4 rotate-180" />
                Back to Home
              </Link>
              <Link
                href="/history"
                className={`flex items-center gap-2 transition-colors duration-300 ${
                  isDark ? 'text-purple-400 hover:text-purple-300' : 'text-purple-600 hover:text-purple-500'
                }`}
              >
                <History className="w-4 h-4" />
                View History
              </Link>
            </div>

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
              className={`text-5xl md:text-6xl font-bold mb-4 leading-tight ${isDark ? 'text-white' : 'text-gray-900'}`}
            >
              Repurpose Your
              <span className="bg-linear-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent animate-gradient">
                Content
              </span>
            </h1>

            <p className={`text-lg md:text-xl mb-8 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              Upload a YouTube video URL and watch AI transform it into excellent Instagram captions
            </p>
          </div>
        </header>

        {/* Input Form */}
        <div className="max-w-3xl mx-auto px-6 pb-16">
          <div className="space-y-6">
            <div
              className={`p-8 rounded-3xl backdrop-blur-xl border transition-all duration-300 ${
                isDark ? 'bg-white/5 border-white/10' : 'bg-white/80 border-gray-200 shadow-xl'
              }`}
            >
              <div className="space-y-6">
                <div>
                  <label
                    htmlFor="videoUrl"
                    className={`flex items-center gap-2 text-sm font-semibold mb-3 ${
                      isDark ? 'text-purple-300' : 'text-purple-700'
                    }`}
                  >
                    <Video className="w-4 h-4" />
                    YouTube Video URL
                    <span className={isDark ? 'text-pink-400' : 'text-pink-600'}>*</span>
                  </label>
                  <input
                    type="url"
                    id="videoUrl"
                    value={videoUrl}
                    onChange={(e) => setVideoUrl(e.target.value)}
                    onKeyDown={(e) => handleKeyDown(e, handleSubmit)}
                    placeholder="https://www.youtube.com/watch?v=..."
                    className={`w-full px-5 py-4 rounded-2xl border-2 transition-all duration-300 ${
                      isDark
                        ? 'bg-white/5 border-white/10 text-white placeholder-gray-500 focus:border-purple-500 focus:bg-white/10'
                        : 'bg-white border-gray-200 text-gray-900 placeholder-gray-400 focus:border-purple-500 focus:bg-white shadow-sm'
                    } focus:outline-none focus:ring-2 focus:ring-purple-500/20`}
                  />
                </div>

                <div>
                  <label
                    htmlFor="title"
                    className={`flex items-center gap-2 text-sm font-semibold mb-3 ${
                      isDark ? 'text-purple-300' : 'text-purple-700'
                    }`}
                  >
                    <FileText className="w-4 h-4" />
                    Video Title
                    <span className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>(Optional)</span>
                  </label>
                  <input
                    type="text"
                    id="title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    onKeyDown={(e) => handleKeyDown(e, handleSubmit)}
                    placeholder="Content Creation Masterclass"
                    className={`w-full px-5 py-4 rounded-2xl border-2 transition-all duration-300 ${
                      isDark
                        ? 'bg-white/5 border-white/10 text-white placeholder-gray-500 focus:border-purple-500 focus:bg-white/10'
                        : 'bg-white border-gray-200 text-gray-900 placeholder-gray-400 focus:border-purple-500 focus:bg-white shadow-sm'
                    } focus:outline-none focus:ring-2 focus:ring-purple-500/20`}
                  />
                </div>

                <div>
                  <label
                    htmlFor="description"
                    className={`flex items-center gap-2 text-sm font-semibold mb-3 ${
                      isDark ? 'text-purple-300' : 'text-purple-700'
                    }`}
                  >
                    <FileText className="w-4 h-4" />
                    Description
                    <span className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>(Optional)</span>
                  </label>
                  <textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Brief description of the video content..."
                    rows={4}
                    className={`w-full px-5 py-4 rounded-2xl border-2 transition-all duration-300 resize-none ${
                      isDark
                        ? 'bg-white/5 border-white/10 text-white placeholder-gray-500 focus:border-purple-500 focus:bg-white/10'
                        : 'bg-white border-gray-200 text-gray-900 placeholder-gray-400 focus:border-purple-500 focus:bg-white shadow-sm'
                    } focus:outline-none focus:ring-2 focus:ring-purple-500/20`}
                  />
                </div>

                {error && (
                  <div className="flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl">
                    <XCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                    <p className="text-sm text-red-300">{error}</p>
                  </div>
                )}

                <button
                  onClick={handleSubmit}
                  disabled={isSubmitting || !videoUrl}
                  className="group w-full px-8 py-5 bg-linear-to-r from-purple-600 to-pink-600 text-white rounded-2xl font-bold text-lg transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl hover:shadow-purple-500/50 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-3"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <Upload className="w-5 h-5" />
                      Start Repurposing
                      <ArrowRight className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" />
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Job History Section */}
            {jobHistory.length > 0 && (
              <div
                className={`p-8 rounded-3xl backdrop-blur-xl border transition-all duration-300 ${
                  isDark ? 'bg-white/5 border-white/10' : 'bg-white/80 border-gray-200 shadow-xl'
                }`}
              >
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2">
                    <History className={`w-5 h-5 ${isDark ? 'text-purple-400' : 'text-purple-600'}`} />
                    <h3 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                      Recent Jobs ({jobHistory.length})
                    </h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setShowHistory(!showHistory)}
                      className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 ${
                        isDark
                          ? 'bg-white/10 text-white hover:bg-white/20'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {showHistory ? 'Hide' : 'Show'} History
                    </button>
                    {jobHistory.length > 0 && (
                      <button
                        onClick={clearHistory}
                        className="p-2 rounded-xl text-red-400 hover:bg-red-500/10 transition-all duration-300"
                        title="Clear all history"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {showHistory && (
                  <div className="space-y-3 max-h-96 overflow-y-auto">
                    {jobHistory.map((job) => (
                      <div
                        key={job.jobId}
                        className={`p-4 rounded-2xl border transition-all duration-300 hover:scale-[1.01] ${
                          isDark ? 'bg-black/30 border-gray-800 hover:bg-black/40' : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-2">
                              {getStatusIcon(job.status)}
                              <span className={`text-sm font-medium ${getStatusColor(job.status)}`}>
                                {job.status.charAt(0).toUpperCase() + job.status.slice(1)}
                              </span>
                              <span className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                                {new Date(job.submittedAt).toLocaleDateString()} {new Date(job.submittedAt).toLocaleTimeString()}
                              </span>
                            </div>
                            <h4 className={`font-medium truncate ${isDark ? 'text-white' : 'text-gray-900'}`}>
                              {job.title}
                            </h4>
                            <a
                              href={job.videoUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`inline-flex items-center gap-1 text-sm hover:underline transition-colors duration-300 ${
                                isDark ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-500'
                              }`}
                            >
                              <Video className="w-3 h-3" />
                              Watch Video
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                          <div className="flex items-center gap-2 ml-4">
                            <Link
                              href={`/results/${job.jobId}`}
                              className={`px-3 py-1 rounded-lg text-sm font-medium transition-all duration-300 ${
                                isDark
                                  ? 'bg-purple-600 text-white hover:bg-purple-500'
                                  : 'bg-purple-600 text-white hover:bg-purple-500'
                              }`}
                            >
                              View
                            </Link>
                            <button
                              onClick={() => deleteHistoryItem(job.jobId)}
                              className="p-1 rounded-lg text-red-400 hover:bg-red-500/10 transition-all duration-300"
                              title="Delete this job"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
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