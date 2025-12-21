'use client';

import { TrendingUp, Copy, Check, Zap, Target, Smartphone, BarChart3, Award, Lightbulb } from 'lucide-react';

interface ViralMoment {
  start: string;
  end: string;
  reason: string;
  content: string;
  viralScore: number;
  hookPotential: string;
  platform: string;
  engagementPrediction: string;
}

interface ViralMomentsTabProps {
  isDark: boolean;
  moments?: Array<{
    start: string;
    end: string;
    reason: string;
    content: string;
    viralScore: number;
    hookPotential?: string;
    platform?: string;
    engagementPrediction?: string;
  }>;
  copiedStates: { [key: string]: boolean };
  onCopy: (text: string, key: string) => void;
}

const ViralMomentsTab: React.FC<ViralMomentsTabProps> = ({
  isDark,
  moments,
  copiedStates,
  onCopy,
}) => {
  if (!moments || moments.length === 0) {
    return (
      <div
        className={`p-8 rounded-3xl backdrop-blur-xl border text-center ${
          isDark ? 'bg-white/5 border-white/10' : 'bg-white/80 border-gray-200 shadow-xl'
        }`}
      >
        <TrendingUp className="w-12 h-12 mx-auto mb-4 text-gray-400" />
        <h3 className={`text-xl font-bold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
          No Viral Moments Found
        </h3>
        <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
          Upload a video to analyze viral moments
        </p>
      </div>
    );
  }

  const getScoreColor = (score: number) => {
    if (score >= 9) return 'text-green-500';
    if (score >= 7) return 'text-yellow-500';
    if (score >= 5) return 'text-orange-500';
    return 'text-red-500';
  };

  const getScoreBg = (score: number) => {
    if (score >= 9) return isDark ? 'bg-green-500/20' : 'bg-green-100';
    if (score >= 7) return isDark ? 'bg-yellow-500/20' : 'bg-yellow-100';
    if (score >= 5) return isDark ? 'bg-orange-500/20' : 'bg-orange-100';
    return isDark ? 'bg-red-500/20' : 'bg-red-100';
  };

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className={`text-3xl font-bold mb-2 flex items-center justify-center gap-3 ${isDark ? 'text-white' : 'text-gray-900'}`}>
          <Zap className="w-8 h-8 text-orange-500" />
          Viral Moments Analysis
        </h2>
        <p className={`text-lg ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
          AI-identified moments with highest engagement potential
        </p>
      </div>

      {moments.map((moment, index) => (
        <div
          key={index}
          className={`p-8 rounded-3xl backdrop-blur-xl border transition-all duration-300 hover:scale-[1.01] ${
            isDark ? 'bg-white/5 border-white/10' : 'bg-white/80 border-gray-200 shadow-xl'
          }`}
        >
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <span
                  className={`px-4 py-2 rounded-xl text-sm font-bold ${
                    isDark ? 'bg-purple-500/20 text-purple-300' : 'bg-purple-100 text-purple-700'
                  }`}
                >
                  #{index + 1} • {moment.start} - {moment.end}
                </span>
                <div className={`px-3 py-1 rounded-lg ${getScoreBg(moment.viralScore)}`}>
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-pink-500" />
                    <span className={`text-sm font-bold ${getScoreColor(moment.viralScore)}`}>
                      {moment.viralScore}/10
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <button
              onClick={() => onCopy(moment.content, `moment-${index}`)}
              className={`p-2 rounded-lg transition-all duration-300 ${
                isDark ? 'hover:bg-white/10' : 'hover:bg-gray-100'
              }`}
            >
              {copiedStates[`moment-${index}`] ? (
                <Check className="w-4 h-4 text-green-500" />
              ) : (
                <Copy className="w-4 h-4 text-gray-500" />
              )}
            </button>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h4 className={`text-lg font-bold mb-3 flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                <Lightbulb className="w-5 h-5 text-yellow-500" />
                Why This Will Go Viral
              </h4>
              <p className={`text-base mb-4 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                {moment.reason}
              </p>
              
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Target className="w-4 h-4 text-purple-500" />
                  <span className={`text-sm font-semibold ${isDark ? 'text-purple-400' : 'text-purple-600'}`}>
                    Hook Potential:
                  </span>
                  <span className={`text-sm ml-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                    {moment.hookPotential || 'High potential'}
                  </span>
                </div>
                
                <div className="flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-blue-500" />
                  <span className={`text-sm font-semibold ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
                    Best Platform:
                  </span>
                  <span className={`text-sm ml-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                    {moment.platform || 'All platforms'}
                  </span>
                </div>
                
                <div className="flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-green-500" />
                  <span className={`text-sm font-semibold ${isDark ? 'text-green-400' : 'text-green-600'}`}>
                    Engagement Prediction:
                  </span>
                  <span className={`text-sm ml-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                    {moment.engagementPrediction || 'High engagement expected'}
                  </span>
                </div>
              </div>
            </div>

            <div>
              <h4 className={`text-lg font-bold mb-3 flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                <Copy className="w-5 h-5 text-blue-500" />
                Viral Content
              </h4>
              <div
                className={`p-4 rounded-2xl border ${
                  isDark ? 'bg-black/30 border-gray-800' : 'bg-gray-50 border-gray-200'
                }`}
              >
                <p
                  className={`text-base leading-relaxed ${
                    isDark ? 'text-gray-300' : 'text-gray-700'
                  }`}
                >
                  "{moment.content}"
                </p>
              </div>
              
              <div className="mt-4 flex gap-2">
                <button
                  onClick={() => onCopy(moment.content, `quote-${index}`)}
                  className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-500 transition-all duration-300 text-sm"
                >
                  {copiedStates[`quote-${index}`] ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  {copiedStates[`quote-${index}`] ? 'Copied!' : 'Copy Quote'}
                </button>
                
                <button
                  className="px-3 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-500 transition-all duration-300 text-sm flex items-center gap-2"
                >
                  <Zap className="w-3 h-3" />
                  Create Reel
                </button>
              </div>
            </div>
          </div>
        </div>
      ))}

      {/* Summary Stats */}
      <div
        className={`p-6 rounded-3xl backdrop-blur-xl border ${
          isDark ? 'bg-white/5 border-white/10' : 'bg-white/80 border-gray-200 shadow-xl'
        }`}
      >
        <h3 className={`text-xl font-bold mb-4 flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
          <BarChart3 className="w-6 h-6 text-indigo-500" />
          Viral Potential Summary
        </h3>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className={`text-2xl font-bold ${isDark ? 'text-green-400' : 'text-green-600'}`}>
              {moments.filter(m => m.viralScore >= 9).length}
            </div>
            <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              High Viral (9-10)
            </div>
          </div>
          
          <div className="text-center">
            <div className={`text-2xl font-bold ${isDark ? 'text-yellow-400' : 'text-yellow-600'}`}>
              {moments.filter(m => m.viralScore >= 7 && m.viralScore < 9).length}
            </div>
            <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              Good Viral (7-8)
            </div>
          </div>
          
          <div className="text-center">
            <div className={`text-2xl font-bold ${isDark ? 'text-purple-400' : 'text-purple-600'}`}>
              {(moments.reduce((acc, m) => acc + m.viralScore, 0) / moments.length).toFixed(1)}
            </div>
            <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              Avg Score
            </div>
          </div>
          
          <div className="text-center">
            <div className={`text-2xl font-bold ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
              {Math.max(...moments.map(m => m.viralScore))}
            </div>
            <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              Peak Score
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViralMomentsTab;