'use client';

import { useState, useEffect } from 'react';
import { useTheme } from 'next-themes';
import Link from 'next/link';
import {
  History,
  ArrowRight,
  CheckCircle,
  Clock,
  AlertCircle,
  Trash2,
  Moon,
  Sun,
  Sparkles,
  Video,
  ExternalLink,
} from 'lucide-react';

interface JobHistoryItem {
  jobId: string;
  videoUrl: string;
  title: string;
  submittedAt: string;
  status: string;
  completedAt?: string;
}

export default function HistoryPage() {
  const [mounted, setMounted] = useState(false);
  const [jobHistory, setJobHistory] = useState<JobHistoryItem[]>([]);
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    setMounted(true);
    // Load job history from localStorage
    const history = JSON.parse(localStorage.getItem('reelflow_history') || '[]');
    setJobHistory(history);
  }, []);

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
        return <CheckCircle className="w-5 h-5 text-green-400" />;
      case 'processing':
        return <Clock className="w-5 h-5 text-yellow-400" />;
      case 'failed':
        return <AlertCircle className="w-5 h-5 text-red-400" />;
      default:
        return <Clock className="w-5 h-5 text-gray-400" />;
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
          <div className="max-w-5xl mx-auto">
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
              <div
                className={`inline-flex items-center gap-2 px-6 py-3 rounded-full mb-8 backdrop-blur-xl border transition-all duration-300 ${
                  isDark
                    ? 'bg-purple-500/10 border-purple-500/20 text-purple-300'
                    : 'bg-purple-100 border-purple-200 text-purple-700'
                }`}
              >
                <History className="w-4 h-4" />
                <span className="text-sm font-medium">Job History</span>
              </div>

              <h1
                className={`text-5xl md:text-6xl font-bold mb-4 leading-tight ${isDark ? 'text-white' : 'text-gray-900'}`}
              >
                Your Content
                <span className="bg-linear-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent animate-gradient">
                  History
                </span>
              </h1>

              <p className={`text-lg md:text-xl ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                View and manage all your processed videos
              </p>
            </div>
          </div>
        </header>

        {/* History Content */}
        <div className="max-w-5xl mx-auto px-6 pb-16">
          {jobHistory.length === 0 ? (
            <div className="text-center py-16">
              <Video className={`w-16 h-16 mx-auto mb-4 ${isDark ? 'text-gray-600' : 'text-gray-400'}`} />
              <h3 className={`text-xl font-bold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                No jobs yet
              </h3>
              <p className={`text-sm mb-6 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                Start by processing your first video
              </p>
              <Link
                href="/repurpose"
                className="inline-flex items-center gap-2 px-6 py-3 bg-linear-to-r from-purple-600 to-pink-600 text-white rounded-2xl font-semibold transition-all duration-300 hover:scale-105"
              >
                <Sparkles className="w-4 h-4" />
                Start Repurposing
              </Link>
            </div>
          ) : (
            <div>
              <div className="flex items-center justify-between mb-8">
                <h2 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  {jobHistory.length} Job{jobHistory.length !== 1 ? 's' : ''}
                </h2>
                <button
                  onClick={clearHistory}
                  className="flex items-center gap-2 px-4 py-2 text-red-400 hover:bg-red-500/10 rounded-xl transition-all duration-300"
                >
                  <Trash2 className="w-4 h-4" />
                  Clear All
                </button>
              </div>

              <div className="grid gap-4">
                {jobHistory.map((job, index) => (
                  <div
                    key={job.jobId}
                    className={`p-6 rounded-3xl backdrop-blur-xl border transition-all duration-300 hover:scale-[1.01] ${
                      isDark ? 'bg-white/5 border-white/10 hover:bg-white/10' : 'bg-white/80 border-gray-200 hover:border-gray-300 shadow-lg hover:shadow-xl'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-3">
                          {getStatusIcon(job.status)}
                          <span className={`text-sm font-medium ${getStatusColor(job.status)}`}>
                            {job.status.charAt(0).toUpperCase() + job.status.slice(1)}
                          </span>
                          <span className={`text-sm ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                            {new Date(job.submittedAt).toLocaleDateString()} at {new Date(job.submittedAt).toLocaleTimeString()}
                          </span>
                          {job.completedAt && (
                            <span className={`text-xs px-2 py-1 rounded-full ${isDark ? 'bg-green-500/10 text-green-400' : 'bg-green-100 text-green-700'}`}>
                              Completed {new Date(job.completedAt).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                        <h3 className={`text-lg font-bold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                          {job.title}
                        </h3>
                        <a
                          href={job.videoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`inline-flex items-center gap-2 text-sm hover:underline transition-colors duration-300 ${
                            isDark ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-500'
                          }`}
                        >
                          <Video className="w-4 h-4" />
                          Watch Video
                          <ExternalLink className="w-3 h-3" />
                        </a>
                        <p className={`text-xs mt-2 ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                          Job ID: {job.jobId}
                        </p>
                      </div>
                      <div className="flex items-center gap-3 ml-6">
                        <Link
                          href={`/results/${job.jobId}`}
                          className="flex items-center gap-2 px-4 py-2 bg-linear-to-r from-purple-600 to-pink-600 text-white rounded-xl font-medium transition-all duration-300 hover:scale-105"
                        >
                          View Results
                          <ArrowRight className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => deleteHistoryItem(job.jobId)}
                          className="p-2 rounded-xl text-red-400 hover:bg-red-500/10 transition-all duration-300"
                          title="Delete this job"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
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