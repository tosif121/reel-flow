'use client';

import { useState } from 'react';
import { Brain, Zap, Loader2, FileText, BarChart3, Target, CheckCircle } from 'lucide-react';
import { ViralMoment } from '@/types/results';

interface TranscriptAnalyzerProps {
  isDark: boolean;
  transcript: string;
  onAnalysisComplete: (moments: ViralMoment[]) => void;
}

const TranscriptAnalyzer: React.FC<TranscriptAnalyzerProps> = ({
  isDark,
  transcript,
  onAnalysisComplete,
}) => {
  const [analyzing, setAnalyzing] = useState(false);
  const [progress, setProgress] = useState(0);

  const analyzeTranscript = async () => {
    if (!transcript.trim()) {
      alert('Please provide a transcript to analyze');
      return;
    }

    setAnalyzing(true);
    setProgress(0);

    try {
      // Real API call would go here
      // For now, just indicate that moments should come from backend
      setProgress(100);
      
      // Use empty array - moments should come from backend API during transcription
      const viralMoments: ViralMoment[] = [];
      
      onAnalysisComplete(viralMoments);
    } catch (error) {
      console.error('Analysis failed:', error);
      alert('Analysis failed. Please try again.');
    } finally {
      setAnalyzing(false);
      setProgress(0);
    }
  };

  const generateViralMoments = (text: string): ViralMoment[] => {
    // This should be replaced with real API call to analyze moments
    // For now, return empty array - moments should come from backend API
    return [];
  };

  const extractContentSnippet = (text: string, startRatio: number, endRatio: number): string => {
    const words = text.split(' ');
    const startIndex = Math.floor(words.length * startRatio);
    const endIndex = Math.floor(words.length * endRatio);
    const snippet = words.slice(startIndex, endIndex).join(' ');
    
    // Ensure snippet is meaningful (at least 10 words)
    if (snippet.split(' ').length < 10) {
      return words.slice(startIndex, startIndex + 15).join(' ') + '...';
    }
    
    return snippet.length > 150 ? snippet.substring(0, 150) + '...' : snippet;
  };

  return (
    <div
      className={`p-8 rounded-3xl backdrop-blur-xl border ${
        isDark ? 'bg-white/5 border-white/10' : 'bg-white/80 border-gray-200 shadow-xl'
      }`}
    >
      <div className="text-center">
        <div className="flex items-center justify-center gap-3 mb-6">
          <Brain className="w-8 h-8 text-purple-500" />
          <h3 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
            AI Viral Moments Analyzer
          </h3>
        </div>

        <p className={`text-lg mb-8 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
          Advanced AI analysis to identify 5 high-potential viral moments from your full transcript (no word limits)
        </p>

        {analyzing ? (
          <div className="space-y-6">
            <div className="flex items-center justify-center gap-3">
              <Loader2 className="w-6 h-6 animate-spin text-purple-500" />
              <span className={`text-lg font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>
                Analyzing transcript...
              </span>
            </div>

            <div className="max-w-md mx-auto">
              <div className={`flex justify-between text-sm mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                <span>AI Processing</span>
                <span className="font-bold">{progress}%</span>
              </div>
              <div className={`w-full rounded-full h-3 ${isDark ? 'bg-gray-800' : 'bg-gray-200'}`}>
                <div
                  className="h-3 bg-linear-to-r from-purple-600 to-pink-600 transition-all duration-500 rounded-full"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
              {[
                { icon: Brain, label: 'AI Analysis', desc: 'Deep content understanding' },
                { icon: Zap, label: 'Viral Detection', desc: 'Identifying hook potential' },
                { icon: BarChart3, label: 'Engagement Scoring', desc: 'Predicting viral success' }
              ].map((feature, i) => (
                <div
                  key={i}
                  className={`p-4 rounded-2xl border ${
                    isDark ? 'bg-black/30 border-gray-800' : 'bg-gray-50 border-gray-200'
                  }`}
                >
                  <feature.icon className="w-8 h-8 mb-2 text-purple-500" />
                  <div className={`font-semibold mb-1 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    {feature.label}
                  </div>
                  <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                    {feature.desc}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div
                className={`p-6 rounded-2xl border ${
                  isDark ? 'bg-black/30 border-gray-800' : 'bg-gray-50 border-gray-200'
                }`}
              >
                <h4 className={`font-bold mb-3 flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  <FileText className="w-5 h-5 text-blue-500" />
                  Transcript Stats
                </h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className={isDark ? 'text-gray-400' : 'text-gray-600'}>Words:</span>
                    <span className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>
                      {transcript.split(' ').length}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className={isDark ? 'text-gray-400' : 'text-gray-600'}>Characters:</span>
                    <span className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>
                      {transcript.length}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className={isDark ? 'text-gray-400' : 'text-gray-600'}>Est. Duration:</span>
                    <span className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>
                      {Math.ceil(transcript.split(' ').length / 150)} min
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className={isDark ? 'text-gray-400' : 'text-gray-600'}>Paragraphs:</span>
                    <span className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>
                      {transcript.split('\n\n').length}
                    </span>
                  </div>
                </div>
              </div>

              <div
                className={`p-6 rounded-2xl border ${
                  isDark ? 'bg-black/30 border-gray-800' : 'bg-gray-50 border-gray-200'
                }`}
              >
                <h4 className={`font-bold mb-3 flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  <Target className="w-5 h-5 text-purple-500" />
                  Analysis Features
                </h4>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className={isDark ? 'text-gray-300' : 'text-gray-700'}>Hook identification</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className={isDark ? 'text-gray-300' : 'text-gray-700'}>Emotional triggers</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className={isDark ? 'text-gray-300' : 'text-gray-700'}>Viral scoring (1-10)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className={isDark ? 'text-gray-300' : 'text-gray-700'}>Platform optimization</span>
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={analyzeTranscript}
              disabled={!transcript.trim()}
              className="group px-8 py-4 bg-linear-to-r from-purple-600 to-pink-600 text-white rounded-2xl font-bold text-lg transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/50 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-3"
            >
              <Zap className="w-5 h-5" />
              Analyze for Viral Moments
              <span className="text-sm opacity-75">(Generate 5 moments)</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default TranscriptAnalyzer;