'use client';

import { Loader2 } from 'lucide-react';

interface ProcessingStateProps {
  isDark: boolean;
  jobId: string;
  progress?: number;
  message?: string;
}

const ProcessingState: React.FC<ProcessingStateProps> = ({ isDark, jobId, progress, message }) => {
  return (
    <div className="text-center mb-12">
      <div
        className={`inline-flex items-center gap-2 px-6 py-3 rounded-full mb-6 backdrop-blur-xl border transition-all duration-300 ${
          isDark
            ? 'bg-yellow-500/10 border-yellow-500/20 text-yellow-300'
            : 'bg-yellow-100 border-yellow-200 text-yellow-700'
        }`}
      >
        <Loader2 className="w-4 h-4 animate-spin" />
        <span className="text-sm font-medium">Processing Content</span>
      </div>

      <h1
        className={`text-5xl md:text-6xl font-bold mb-4 leading-tight ${
          isDark ? 'text-white' : 'text-gray-900'
        }`}
      >
        Processing Your{' '}
        <span className="bg-linear-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent animate-gradient">
          Content
        </span>
      </h1>

      <p className={`text-lg md:text-xl mb-4 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
        AI is analyzing your video and generating captions
      </p>

      <p className={`text-sm mb-6 ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>Job ID: {jobId}</p>

      {progress && (
        <div className="max-w-md mx-auto mb-6">
          <div
            className={`flex justify-between text-sm mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}
          >
            <span>{message || 'Processing...'}</span>
            <span className="font-bold">{progress}%</span>
          </div>
          <div className={`w-full rounded-full h-2 ${isDark ? 'bg-gray-800' : 'bg-gray-200'}`}>
            <div
              className="h-2 bg-linear-to-r from-purple-600 to-pink-600 transition-all duration-500 rounded-full"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>
      )}

      <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
        This usually takes 30-60 seconds. The page will update automatically.
      </p>
    </div>
  );
};

export default ProcessingState;