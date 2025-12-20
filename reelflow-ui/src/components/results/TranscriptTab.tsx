'use client';

import { Copy, Check } from 'lucide-react';

interface Language {
  code: string;
  name: string;
  flag: string;
}

interface TranscriptTabProps {
  isDark: boolean;
  transcript: string;
  selectedLanguage: string;
  languages: Language[];
  copiedStates: { [key: string]: boolean };
  onCopy: (text: string, key: string) => void;
}

const TranscriptTab: React.FC<TranscriptTabProps> = ({
  isDark,
  transcript,
  selectedLanguage,
  languages,
  copiedStates,
  onCopy,
}) => {
  return (
    <div
      className={`p-8 rounded-3xl backdrop-blur-xl border ${
        isDark ? 'bg-white/5 border-white/10' : 'bg-white/80 border-gray-200 shadow-xl'
      }`}
    >
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-3">
          <h3 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>Full Transcript</h3>
          {selectedLanguage !== 'native' && (
            <span
              className={`px-3 py-1 rounded-full text-xs font-medium ${
                isDark ? 'bg-purple-500/20 text-purple-300' : 'bg-purple-100 text-purple-700'
              }`}
            >
              {languages.find((l) => l.code === selectedLanguage)?.flag}{' '}
              {languages.find((l) => l.code === selectedLanguage)?.name}
            </span>
          )}
        </div>
        <button
          onClick={() => onCopy(transcript, 'transcript')}
          className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-xl hover:bg-purple-500 transition-all duration-300"
        >
          {copiedStates['transcript'] ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          {copiedStates['transcript'] ? 'Copied!' : 'Copy'}
        </button>
      </div>
      <div
        className={`p-6 rounded-2xl border overflow-y-auto ${
          isDark ? 'bg-black/30 border-gray-800' : 'bg-gray-50 border-gray-200'
        }`}
        style={{ maxHeight: 'none', minHeight: '400px' }}
      >
        <p
          className={`text-base leading-relaxed whitespace-pre-wrap ${
            isDark ? 'text-gray-300' : 'text-gray-700'
          }`}
        >
          {transcript || 'No transcript available'}
        </p>
      </div>
    </div>
  );
};

export default TranscriptTab;