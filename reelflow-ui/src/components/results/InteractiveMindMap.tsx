'use client';

import { Zap, FileText, Smartphone, Globe, Target, BarChart3, Play, Lightbulb } from 'lucide-react';
import DraggableNode from './DraggableNode';

interface JobResults {
  stats?: {
    transcriptWordCount: number;
    momentsFound: number;
    captionsGenerated: {
      instagram: number;
    };
  };
  moments?: Array<{
    viralScore: number;
  }>;
}

interface Language {
  code: string;
  name: string;
}

interface InteractiveMindMapProps {
  isDark: boolean;
  data?: JobResults;
  languages: Language[];
  selectedLanguage: string;
}

const InteractiveMindMap: React.FC<InteractiveMindMapProps> = ({
  isDark,
  data,
  languages,
  selectedLanguage,
}) => {
  if (!data) return null;

  const maxViralScore = data.moments?.length 
    ? Math.max(...data.moments.map(m => m.viralScore))
    : 0;
  
  const avgViralScore = data.moments?.length
    ? (data.moments.reduce((acc, m) => acc + m.viralScore, 0) / data.moments.length).toFixed(1)
    : 0;

  return (
    <div
      className={`p-8 rounded-3xl backdrop-blur-xl border ${
        isDark ? 'bg-white/5 border-white/10' : 'bg-white/80 border-gray-200 shadow-xl'
      }`}
    >
      <div className="flex items-center gap-3 mb-6">
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center ${
            isDark ? 'bg-purple-500/20' : 'bg-purple-100'
          }`}
        >
          <Play className="w-6 h-6 text-purple-500" />
        </div>
        <div>
          <h3 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
            Content Creation Workflow
          </h3>
          <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
            Interactive workflow map - drag nodes to customize your content strategy
          </p>
        </div>
        <span className={`ml-auto text-sm px-4 py-2 rounded-full flex items-center gap-2 ${isDark ? 'bg-green-500/20 text-green-300' : 'bg-green-100 text-green-700'}`}>
          <Lightbulb className="w-4 h-4" />
          Drag to rearrange
        </span>
      </div>

      {/* Draggable Mind Map */}
      <div className="relative rounded-2xl" style={{ minHeight: '500px', overflow: 'visible' }}>
        <div className={`absolute inset-0 ${isDark ? 'bg-gray-900/50' : 'bg-gray-100'} rounded-2xl`} style={{ overflow: 'visible' }}>
          
          {/* Central Hub - Video Content */}
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-10">
            <div
              className={`px-8 py-6 rounded-2xl border-4 border-purple-500 ${
                isDark ? 'bg-purple-900/50 text-white shadow-2xl' : 'bg-purple-100 text-purple-900 shadow-xl'
              } font-bold text-center max-w-xs cursor-pointer hover:scale-105 transition-transform duration-300`}
            >
              <div className="flex items-center justify-center gap-2 text-lg mb-2">
                <Play className="w-5 h-5" />
                Video Content
              </div>
              <div className="text-sm font-normal">{data.stats?.transcriptWordCount || 0} words analyzed</div>
              <div className="text-xs mt-1 opacity-75">Content Hub</div>
            </div>
          </div>

          {/* Workflow Nodes */}
          <DraggableNode
            initialPosition={{ x: 50, y: 80 }}
            isDark={isDark}
            color="pink"
            title="Viral Moments"
            subtitle={`${data.moments?.length || 0} moments identified`}
            details={[
              `Peak score: ${maxViralScore}/10`,
              `Avg engagement: ${avgViralScore}/10`,
              'Hook potential: High'
            ]}
          />

          <DraggableNode
            initialPosition={{ x: 600, y: 80 }}
            isDark={isDark}
            color="blue"
            title="Content Structure"
            subtitle="Organized framework"
            details={[
              'Opening Hook (0:00-0:15)',
              'Key Insights (0:15-2:00)',
              'Call to Action (2:00+)'
            ]}
          />

          <DraggableNode
            initialPosition={{ x: 50, y: 350 }}
            isDark={isDark}
            color="green"
            title="Social Content"
            subtitle={`${data.stats?.captionsGenerated?.instagram || 0} captions ready`}
            details={[
              'Instagram optimized',
              'Hashtag strategy included',
              'Engagement hooks'
            ]}
          />

          <DraggableNode
            initialPosition={{ x: 600, y: 350 }}
            isDark={isDark}
            color="yellow"
            title="Multi-Language"
            subtitle="12 languages supported"
            details={[
              'Native: Original',
              `Current: ${languages.find((l) => l.code === selectedLanguage)?.name || 'Original'}`,
              'Auto-translation ready'
            ]}
          />

          <DraggableNode
            initialPosition={{ x: 325, y: 50 }}
            isDark={isDark}
            color="indigo"
            title="Target Audience"
            subtitle="Content creators & marketers"
            details={[
              'Pain point focused',
              'Actionable insights',
              'Professional tone'
            ]}
          />

          <DraggableNode
            initialPosition={{ x: 325, y: 420 }}
            isDark={isDark}
            color="red"
            title="Performance Metrics"
            subtitle="Data-driven insights"
            details={[
              'Engagement prediction: High',
              `Viral potential: ${avgViralScore}/10`,
              'Completion rate: 85%+'
            ]}
          />

          {/* Connection Lines */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 1 }}>
            <line x1="50%" y1="50%" x2="20%" y2="25%" stroke={isDark ? '#ec4899' : '#be185d'} strokeWidth="2" strokeDasharray="4,4" opacity="0.6" />
            <line x1="50%" y1="50%" x2="80%" y2="25%" stroke={isDark ? '#3b82f6' : '#1d4ed8'} strokeWidth="2" strokeDasharray="4,4" opacity="0.6" />
            <line x1="50%" y1="50%" x2="20%" y2="75%" stroke={isDark ? '#10b981' : '#059669'} strokeWidth="2" strokeDasharray="4,4" opacity="0.6" />
            <line x1="50%" y1="50%" x2="80%" y2="75%" stroke={isDark ? '#f59e0b' : '#d97706'} strokeWidth="2" strokeDasharray="4,4" opacity="0.6" />
            <line x1="50%" y1="50%" x2="50%" y2="15%" stroke={isDark ? '#6366f1' : '#4f46e5'} strokeWidth="2" strokeDasharray="4,4" opacity="0.6" />
            <line x1="50%" y1="50%" x2="50%" y2="85%" stroke={isDark ? '#ef4444' : '#dc2626'} strokeWidth="2" strokeDasharray="4,4" opacity="0.6" />
          </svg>
        </div>
      </div>

      <div className="mt-6 text-center">
        <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl ${isDark ? 'bg-blue-500/10 text-blue-300' : 'bg-blue-50 text-blue-700'}`}>
          <Lightbulb className="w-4 h-4" />
          <span className="text-sm font-medium">
            Drag nodes to reorganize your content workflow. Each element represents a key aspect of your video analysis.
          </span>
        </div>
      </div>
    </div>
  );
};

export default InteractiveMindMap;