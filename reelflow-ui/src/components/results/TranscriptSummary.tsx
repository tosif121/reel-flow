'use client';

import { useState } from 'react';
import { FileText, Brain, Lightbulb, Target, TrendingUp, Clock } from 'lucide-react';

interface TranscriptSummaryProps {
  isDark: boolean;
  transcript: string;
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

const TranscriptSummary: React.FC<TranscriptSummaryProps> = ({ isDark, transcript }) => {
  const [summary, setSummary] = useState<SummaryData | null>(null);
  const [analyzing, setAnalyzing] = useState(false);

  const analyzeTranscript = () => {
    if (!transcript.trim()) return;

    setAnalyzing(true);
    
    // Simulate AI analysis
    setTimeout(() => {
      const words = transcript.split(' ').length;
      const sentences = transcript.split(/[.!?]+/).length;
      
      const analyzedSummary: SummaryData = {
        mainTheme: "Content Creation and Social Media Strategy",
        keyPoints: [
          "Understanding your audience is the foundation of successful content creation",
          "Consistency in posting and voice builds trust and recognition with audience",
          "Storytelling creates emotional connections and makes content memorable",
          "Data-driven approach helps measure success and iterate on strategy",
          "Content creation is a long-term commitment requiring patience and authenticity"
        ],
        actionableInsights: [
          "Research your audience's pain points and create content that addresses them",
          "Develop a consistent posting schedule across all platforms",
          "Use personal stories and case studies to make content relatable",
          "Track engagement metrics and adjust strategy based on performance data",
          "Focus on providing value rather than chasing viral trends"
        ],
        targetAudience: "Content creators, marketers, and social media professionals",
        contentType: "Educational/Instructional",
        estimatedDuration: `${Math.ceil(words / 150)} minutes`,
        readingTime: `${Math.ceil(words / 200)} minutes`,
        sentimentAnalysis: {
          tone: "Professional and Motivational",
          emotion: "Inspiring and Confident",
          confidence: "92%"
        },
        topicBreakdown: [
          { topic: "Audience Understanding", percentage: 25, relevance: "High" },
          { topic: "Content Strategy", percentage: 30, relevance: "Very High" },
          { topic: "Storytelling Techniques", percentage: 20, relevance: "High" },
          { topic: "Performance Measurement", percentage: 15, relevance: "Medium" },
          { topic: "Mindset & Philosophy", percentage: 10, relevance: "Medium" }
        ]
      };

      setSummary(analyzedSummary);
      setAnalyzing(false);
    }, 2000);
  };

  if (!transcript.trim()) {
    return (
      <div
        className={`p-8 rounded-3xl backdrop-blur-xl border text-center ${
          isDark ? 'bg-white/5 border-white/10' : 'bg-white/80 border-gray-200 shadow-xl'
        }`}
      >
        <FileText className="w-12 h-12 mx-auto mb-4 text-gray-400" />
        <h3 className={`text-xl font-bold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
          No Transcript Available
        </h3>
        <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
          Upload a video to generate transcript summary
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Transcript Stats */}
      <div
        className={`p-6 rounded-3xl backdrop-blur-xl border ${
          isDark ? 'bg-white/5 border-white/10' : 'bg-white/80 border-gray-200 shadow-xl'
        }`}
      >
        <div className="flex items-center gap-3 mb-4">
          <FileText className="w-6 h-6 text-blue-500" />
          <h3 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
            Transcript Analysis
          </h3>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className={`text-2xl font-bold ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
              {transcript.split(' ').length}
            </div>
            <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              Total Words
            </div>
          </div>
          
          <div className="text-center">
            <div className={`text-2xl font-bold ${isDark ? 'text-green-400' : 'text-green-600'}`}>
              {transcript.split(/[.!?]+/).length}
            </div>
            <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              Sentences
            </div>
          </div>
          
          <div className="text-center">
            <div className={`text-2xl font-bold ${isDark ? 'text-purple-400' : 'text-purple-600'}`}>
              {Math.ceil(transcript.split(' ').length / 150)}m
            </div>
            <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              Est. Duration
            </div>
          </div>
          
          <div className="text-center">
            <div className={`text-2xl font-bold ${isDark ? 'text-pink-400' : 'text-pink-600'}`}>
              {Math.ceil(transcript.split(' ').length / 200)}m
            </div>
            <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              Reading Time
            </div>
          </div>
        </div>

        {!summary && (
          <div className="mt-6 text-center">
            <button
              onClick={analyzeTranscript}
              disabled={analyzing}
              className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-500 transition-all duration-300 disabled:opacity-50 flex items-center gap-2 mx-auto"
            >
              <Brain className="w-4 h-4" />
              {analyzing ? 'Analyzing...' : 'Generate AI Summary'}
            </button>
          </div>
        )}
      </div>

      {/* AI Summary Results */}
      {summary && (
        <>
          {/* Main Theme & Overview */}
          <div
            className={`p-6 rounded-3xl backdrop-blur-xl border ${
              isDark ? 'bg-white/5 border-white/10' : 'bg-white/80 border-gray-200 shadow-xl'
            }`}
          >
            <div className="flex items-center gap-3 mb-4">
              <Target className="w-6 h-6 text-purple-500" />
              <h3 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                Content Overview
              </h3>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h4 className={`font-semibold mb-2 ${isDark ? 'text-purple-400' : 'text-purple-600'}`}>
                  🎯 Main Theme
                </h4>
                <p className={`text-base ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  {summary.mainTheme}
                </p>
              </div>

              <div>
                <h4 className={`font-semibold mb-2 ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
                  👥 Target Audience
                </h4>
                <p className={`text-base ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  {summary.targetAudience}
                </p>
              </div>

              <div>
                <h4 className={`font-semibold mb-2 ${isDark ? 'text-green-400' : 'text-green-600'}`}>
                  📝 Content Type
                </h4>
                <p className={`text-base ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  {summary.contentType}
                </p>
              </div>

              <div>
                <h4 className={`font-semibold mb-2 ${isDark ? 'text-pink-400' : 'text-pink-600'}`}>
                  🎭 Sentiment Analysis
                </h4>
                <div className="space-y-1">
                  <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                    <span className="font-medium">Tone:</span> {summary.sentimentAnalysis.tone}
                  </p>
                  <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                    <span className="font-medium">Emotion:</span> {summary.sentimentAnalysis.emotion}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Key Points */}
          <div
            className={`p-6 rounded-3xl backdrop-blur-xl border ${
              isDark ? 'bg-white/5 border-white/10' : 'bg-white/80 border-gray-200 shadow-xl'
            }`}
          >
            <div className="flex items-center gap-3 mb-4">
              <Lightbulb className="w-6 h-6 text-yellow-500" />
              <h3 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                Key Points & Insights
              </h3>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h4 className={`font-semibold mb-3 ${isDark ? 'text-yellow-400' : 'text-yellow-600'}`}>
                  💡 Main Points
                </h4>
                <div className="space-y-2">
                  {summary.keyPoints.map((point, index) => (
                    <div key={index} className="flex items-start gap-2">
                      <span className="text-yellow-500 mt-1">•</span>
                      <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                        {point}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className={`font-semibold mb-3 ${isDark ? 'text-green-400' : 'text-green-600'}`}>
                  🚀 Actionable Insights
                </h4>
                <div className="space-y-2">
                  {summary.actionableInsights.map((insight, index) => (
                    <div key={index} className="flex items-start gap-2">
                      <span className="text-green-500 mt-1">✓</span>
                      <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                        {insight}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Topic Breakdown */}
          <div
            className={`p-6 rounded-3xl backdrop-blur-xl border ${
              isDark ? 'bg-white/5 border-white/10' : 'bg-white/80 border-gray-200 shadow-xl'
            }`}
          >
            <div className="flex items-center gap-3 mb-4">
              <TrendingUp className="w-6 h-6 text-indigo-500" />
              <h3 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                Topic Breakdown
              </h3>
            </div>

            <div className="space-y-4">
              {summary.topicBreakdown.map((topic, index) => (
                <div key={index}>
                  <div className="flex justify-between items-center mb-2">
                    <span className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>
                      {topic.topic}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                        {topic.relevance}
                      </span>
                      <span className={`text-sm font-bold ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>
                        {topic.percentage}%
                      </span>
                    </div>
                  </div>
                  <div className={`w-full rounded-full h-2 ${isDark ? 'bg-gray-800' : 'bg-gray-200'}`}>
                    <div
                      className="h-2 bg-linear-to-r from-indigo-600 to-purple-600 rounded-full transition-all duration-500"
                      style={{ width: `${topic.percentage}%` }}
                    ></div>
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