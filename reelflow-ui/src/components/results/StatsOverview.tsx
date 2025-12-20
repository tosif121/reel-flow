'use client';

import { FileText, TrendingUp, Smartphone } from 'lucide-react';

interface Stats {
  transcriptWordCount: number;
  momentsFound: number;
  captionsGenerated: {
    instagram: number;
  };
}

interface StatsOverviewProps {
  isDark: boolean;
  stats?: Stats;
}

const StatsOverview: React.FC<StatsOverviewProps> = ({ isDark, stats }) => {
  if (!stats) return null;

  const statsData = [
    {
      value: stats.transcriptWordCount,
      label: 'Words Transcribed',
      icon: FileText,
      color: 'purple',
    },
    { 
      value: stats.momentsFound, 
      label: 'Viral Moments', 
      icon: TrendingUp, 
      color: 'pink' 
    },
    {
      value: stats.captionsGenerated.instagram,
      label: 'Instagram Captions',
      icon: Smartphone,
      color: 'blue',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12 max-w-4xl mx-auto">
      {statsData.map((stat, i) => {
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
            <Icon
              className={`w-8 h-8 mx-auto mb-4 ${
                isDark ? `text-${stat.color}-400` : `text-${stat.color}-600`
              }`}
            />
            <div
              className={`text-4xl font-bold mb-2 ${
                isDark ? `text-${stat.color}-400` : `text-${stat.color}-600`
              }`}
            >
              {stat.value}
            </div>
            <div className={`text-base font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              {stat.label}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default StatsOverview;