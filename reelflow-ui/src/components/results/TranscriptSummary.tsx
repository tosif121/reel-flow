'use client';
import { useState, useEffect } from 'react';
import { FileText, Brain, Lightbulb, Target, TrendingUp, Users, BookOpen, Heart, CheckCircle } from 'lucide-react';

interface TranscriptSummaryProps {
  isDark: boolean;
  transcript: string;
  analysisData?: SummaryData | null;
}

interface SummaryData {
  mainTheme: string;
  keyPoints: string[];
  actionableInsights: string[];
  targetAudience: string;
  contentType: string;
  estimatedDuration: string;
  readingTime: string;
  sentimentAnalysis: {
    tone: string;
    emotion: string;
    confidence: string;
  };
  topicBreakdown: {
    topic: string;
    percentage: number;
    relevance: string;
  }[];
}

const TranscriptSummary: React.FC<TranscriptSummaryProps> = ({ isDark, transcript, analysisData }) => {
  const [summary, setSummary] = useState<SummaryData | null>(analysisData || null);

  // Auto-set analysis data when it becomes available
  useEffect(() => {
    if (analysisData && !summary) {
      setSummary(analysisData);
    }
  }, [analysisData, summary]);

  if (!transcript.trim()) {
    return (
      <div className={`p-8 rounded-xl border-2 border-dashed text-center ${
        isDark 
          ? 'bg-gray-800/50 border-gray-600 text-gray-400' 
          : 'bg-gray-50 border-gray-300 text-gray-500'
      }`}>
        <FileText className="mx-auto mb-3 opacity-50" size={48} />
        <h3 className="text-lg font-semibold mb-2">No Transcript Available</h3>
        <p className="text-sm">Upload a video to generate transcript summary</p>
      </div>
    );
  }

  const stats = {
    words: transcript.split(' ').length,
    sentences: transcript.split(/[.!?]+/).filter(s => s.trim()).length,
    duration: Math.ceil(transcript.split(' ').length / 150),
    readingTime: Math.ceil(transcript.split(' ').length / 200)
  };

  return (
    <div className="space-y-6">
      {/* Transcript Stats */}
      <div className={`p-6 rounded-xl ${
        isDark ? 'bg-linear-to-br from-indigo-900/30 to-purple-900/30' : 'bg-linear-to-br from-indigo-50 to-purple-50'
      }`}>
        <div className="flex items-center gap-2 mb-4">
          <Brain className={isDark ? 'text-indigo-400' : 'text-indigo-600'} size={24} />
          <h3 className="text-lg font-semibold">Transcript Analysis</h3>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className={`p-4 rounded-lg ${isDark ? 'bg-gray-800/50' : 'bg-white/80'}`}>
            <div className="text-2xl font-bold text-indigo-500">{stats.words}</div>
            <div className="text-sm opacity-70">Total Words</div>
          </div>
          <div className={`p-4 rounded-lg ${isDark ? 'bg-gray-800/50' : 'bg-white/80'}`}>
            <div className="text-2xl font-bold text-purple-500">{stats.sentences}</div>
            <div className="text-sm opacity-70">Sentences</div>
          </div>
          <div className={`p-4 rounded-lg ${isDark ? 'bg-gray-800/50' : 'bg-white/80'}`}>
            <div className="text-2xl font-bold text-blue-500">{stats.duration}m</div>
            <div className="text-sm opacity-70">Est. Duration</div>
          </div>
          <div className={`p-4 rounded-lg ${isDark ? 'bg-gray-800/50' : 'bg-white/80'}`}>
            <div className="text-2xl font-bold text-teal-500">{stats.readingTime}m</div>
            <div className="text-sm opacity-70">Reading Time</div>
          </div>
        </div>
      </div>

      {/* AI Summary Results */}
      {summary && (
        <>
          {/* Main Theme & Overview */}
          <div className={`p-6 rounded-xl ${isDark ? 'bg-gray-800/50' : 'bg-white shadow-sm'}`}>
            <div className="flex items-center gap-2 mb-4">
              <Target className={isDark ? 'text-blue-400' : 'text-blue-600'} size={24} />
              <h3 className="text-lg font-semibold">Content Overview</h3>
            </div>
            
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Lightbulb size={18} className="text-yellow-500" />
                  <span className="font-semibold text-sm opacity-70">Main Theme</span>
                </div>
                <p className={`p-3 rounded-lg ${isDark ? 'bg-gray-700/50' : 'bg-gray-50'}`}>
                  {summary.mainTheme}
                </p>
              </div>
              
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Users size={18} className="text-green-500" />
                  <span className="font-semibold text-sm opacity-70">Target Audience</span>
                </div>
                <p className={`p-3 rounded-lg ${isDark ? 'bg-gray-700/50' : 'bg-gray-50'}`}>
                  {summary.targetAudience}
                </p>
              </div>
              
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <BookOpen size={18} className="text-purple-500" />
                  <span className="font-semibold text-sm opacity-70">Content Type</span>
                </div>
                <p className={`p-3 rounded-lg ${isDark ? 'bg-gray-700/50' : 'bg-gray-50'}`}>
                  {summary.contentType}
                </p>
              </div>
              
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Heart size={18} className="text-red-500" />
                  <span className="font-semibold text-sm opacity-70">Sentiment Analysis</span>
                </div>
                <p className={`p-3 rounded-lg ${isDark ? 'bg-gray-700/50' : 'bg-gray-50'} text-sm`}>
                  <span className="font-medium">Tone:</span> {summary.sentimentAnalysis.tone}<br/>
                  <span className="font-medium">Emotion:</span> {summary.sentimentAnalysis.emotion}
                </p>
              </div>
            </div>
          </div>

          {/* Key Points */}
          <div className={`p-6 rounded-xl ${isDark ? 'bg-gray-800/50' : 'bg-white shadow-sm'}`}>
            <div className="flex items-center gap-2 mb-4">
              <CheckCircle className={isDark ? 'text-green-400' : 'text-green-600'} size={24} />
              <h3 className="text-lg font-semibold">Key Points & Insights</h3>
            </div>
            
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <TrendingUp size={18} className="text-blue-500" />
                  Main Points
                </h4>
                <div className="space-y-2">
                  {summary.keyPoints.map((point, index) => (
                    <div 
                      key={index}
                      className={`p-3 rounded-lg flex items-start gap-3 ${
                        isDark ? 'bg-gray-700/50' : 'bg-gray-50'
                      }`}
                    >
                      <span className="shrink-0 w-6 h-6 rounded-full bg-blue-500 text-white text-xs flex items-center justify-center font-semibold mt-0.5">
                        {index + 1}
                      </span>
                      <p className="text-sm flex-1">{point}</p>
                    </div>
                  ))}
                </div>
              </div>
              
              <div>
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <Lightbulb size={18} className="text-yellow-500" />
                  Actionable Insights
                </h4>
                <div className="space-y-2">
                  {summary.actionableInsights.map((insight, index) => (
                    <div 
                      key={index}
                      className={`p-3 rounded-lg flex items-start gap-3 ${
                        isDark ? 'bg-gray-700/50' : 'bg-gray-50'
                      }`}
                    >
                      <CheckCircle size={18} className="text-green-500 shrink-0 mt-0.5" />
                      <p className="text-sm flex-1">{insight}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Topic Breakdown */}
          <div className={`p-6 rounded-xl ${isDark ? 'bg-gray-800/50' : 'bg-white shadow-sm'}`}>
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className={isDark ? 'text-purple-400' : 'text-purple-600'} size={24} />
              <h3 className="text-lg font-semibold">Topic Breakdown</h3>
            </div>
            
            <div className="space-y-3">
              {summary.topicBreakdown.map((topic, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-sm">{topic.topic}</span>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs px-2 py-1 rounded ${
                        topic.relevance === 'High' 
                          ? 'bg-green-500/20 text-green-500'
                          : topic.relevance === 'Medium'
                          ? 'bg-yellow-500/20 text-yellow-500'
                          : 'bg-gray-500/20 text-gray-500'
                      }`}>
                        {topic.relevance}
                      </span>
                      <span className="text-sm font-semibold">{topic.percentage}%</span>
                    </div>
                  </div>
                  <div className={`w-full h-2 rounded-full overflow-hidden ${
                    isDark ? 'bg-gray-700' : 'bg-gray-200'
                  }`}>
                    <div 
                      className="h-full bg-linear-to-r from-indigo-500 to-purple-500 transition-all duration-500"
                      style={{ width: `${topic.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default TranscriptSummary;