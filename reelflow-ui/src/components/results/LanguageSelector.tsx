'use client';

import { Loader2 } from 'lucide-react';

interface Language {
  code: string;
  name: string;
  flag: string;
}

interface LanguageSelectorProps {
  isDark: boolean;
  languages: Language[];
  selectedLanguage: string;
  translating: boolean;
  onLanguageChange: (languageCode: string) => void;
}

const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  isDark,
  languages,
  selectedLanguage,
  translating,
  onLanguageChange,
}) => {
  return (
    <div className="flex items-center gap-3">
      <span className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Language:</span>
      <div className="relative">
        <select
          value={selectedLanguage}
          onChange={(e) => onLanguageChange(e.target.value)}
          disabled={translating}
          className={`appearance-none px-4 py-2 pr-10 rounded-xl border font-medium text-sm transition-all duration-300 ${
            isDark
              ? 'bg-white/10 border-white/20 text-white hover:bg-white/20 focus:bg-white/20'
              : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50 focus:bg-white shadow-sm'
          } focus:outline-none focus:ring-2 focus:ring-purple-500/20 disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          {languages.map((lang) => (
            <option
              key={lang.code}
              value={lang.code}
              className={isDark ? 'bg-gray-800 text-white' : 'bg-white text-gray-900'}
            >
              {lang.flag} {lang.name}
            </option>
          ))}
        </select>
        <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
          {translating ? (
            <Loader2 className="w-4 h-4 animate-spin text-purple-500" />
          ) : (
            <svg
              className={`w-4 h-4 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          )}
        </div>
      </div>
      {translating && (
        <span className={`text-xs ${isDark ? 'text-purple-400' : 'text-purple-600'}`}>Translating...</span>
      )}
    </div>
  );
};

export default LanguageSelector;