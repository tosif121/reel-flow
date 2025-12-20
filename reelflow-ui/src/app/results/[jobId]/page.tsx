'use client';

import { useState, useEffect } from 'react';
import { useTheme } from 'next-themes';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  Sparkles,
  AlertCircle,
  ArrowRight,
  Moon,
  Sun,
} from 'lucide-react';

// Components
import StatsOverview from '@/components/results/StatsOverview';
import InteractiveMindMap from '@/components/results/InteractiveMindMap';
import LanguageSelector from '@/components/results/LanguageSelector';
import TabNavigation from '@/components/results/TabNavigation';
import TranscriptTab from '@/components/results/TranscriptTab';
import ProcessingState from '@/components/results/ProcessingState';
import ViralMomentsTab from '@/components/results/ViralMomentsTab';
import TranscriptAnalyzer from '@/components/results/TranscriptAnalyzer';
import TranscriptSummary from '@/components/results/TranscriptSummary';

// Types
import { JobResults, Language, TranslatedContent, ViralMoment } from '@/types/results';

export default function ResultsPage() {
  const [mounted, setMounted] = useState(false);
  const [results, setResults] = useState<JobResults | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('overview');
  const [copiedStates, setCopiedStates] = useState<{ [key: string]: boolean }>({});
  const [selectedLanguage, setSelectedLanguage] = useState<string>('native');
  const [translatedContent, setTranslatedContent] = useState<TranslatedContent>({});
  const [translating, setTranslating] = useState(false);
  const [analyzedMoments, setAnalyzedMoments] = useState<ViralMoment[]>([]);
  const { theme, setTheme } = useTheme();
  const params = useParams();
  const jobId = params.jobId as string;

  // Supported languages
  const languages: Language[] = [
    { code: 'native', name: 'Original Language', flag: '🌐' },
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'hi', name: 'Hindi', flag: '🇮🇳' },
    { code: 'es', name: 'Spanish', flag: '🇪🇸' },
    { code: 'fr', name: 'French', flag: '🇫🇷' },
    { code: 'de', name: 'German', flag: '🇩🇪' },
    { code: 'pt', name: 'Portuguese', flag: '🇵🇹' },
    { code: 'ar', name: 'Arabic', flag: '🇸🇦' },
    { code: 'zh', name: 'Chinese', flag: '🇨🇳' },
    { code: 'ja', name: 'Japanese', flag: '🇯🇵' },
    { code: 'ko', name: 'Korean', flag: '🇰🇷' },
    { code: 'ru', name: 'Russian', flag: '🇷🇺' },
  ];

  // Translate content to selected language
  const translateContent = async (targetLanguage: string) => {
    if (!results?.results || targetLanguage === 'native') return;

    setTranslating(true);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

      // Translate transcript
      const transcriptResponse = await fetch(`${apiUrl}/api/reelflow/translate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: results.results.transcript || '',
          targetLanguage: languages.find((l) => l.code === targetLanguage)?.name || targetLanguage,
          sourceLanguage: 'auto-detected',
        }),
      });

      const transcriptData = await transcriptResponse.json();

      // Translate captions
      const captionsPromises = (results.results.captions?.instagram || []).map(async (caption) => {
        const captionText = typeof caption === 'string' ? caption : caption.caption || '';
        const response = await fetch(`${apiUrl}/api/reelflow/translate`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: captionText,
            targetLanguage: languages.find((l) => l.code === targetLanguage)?.name || targetLanguage,
            sourceLanguage: 'auto-detected',
          }),
        });
        return response.json();
      });

      const captionsData = await Promise.all(captionsPromises);

      setTranslatedContent({
        ...translatedContent,
        [targetLanguage]: {
          transcript: transcriptData.translatedText,
          captions: captionsData.map((d) => d.translatedText),
        },
      });
    } catch (error) {
      console.error('Translation failed:', error);
    } finally {
      setTranslating(false);
    }
  };

  // Handle language change
  const handleLanguageChange = async (languageCode: string) => {
    setSelectedLanguage(languageCode);

    if (languageCode !== 'native' && !translatedContent[languageCode]) {
      await translateContent(languageCode);
    }
  };

  // Get content in selected language
  const getContent = () => {
    if (selectedLanguage === 'native' || !translatedContent[selectedLanguage]) {
      return {
        transcript: results?.results?.transcript || '',
        captions: results?.results?.captions?.instagram || [],
      };
    }
    return translatedContent[selectedLanguage];
  };

  useEffect(() => {
    setMounted(true);
    if (jobId) {
      // First check if we have cached results
      const cachedResults = localStorage.getItem(`reelflow_results_${jobId}`);
      if (cachedResults) {
        try {
          const parsed = JSON.parse(cachedResults);
          setResults(parsed);
          setLoading(false);
          return;
        } catch (error) {
          console.error('Failed to parse cached results:', error);
        }
      }

      // If no cached data, fetch from API
      fetchResults();
    }
  }, [jobId]);

  const fetchResults = async () => {
    try {
      setLoading(true);
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      const response = await fetch(`${apiUrl}/api/reelflow/status/${jobId}`);

      if (!response.ok) {
        throw new Error('Failed to fetch results');
      }

      const data = await response.json();
      setResults(data);

      setLoading(false);

      // If job is still processing, poll every 2 seconds
      if (data.status !== 'completed' && data.status !== 'failed') {
        setTimeout(fetchResults, 2000);
      } else if (data.status === 'completed') {
        // Cache completed results locally
        localStorage.setItem(`reelflow_results_${jobId}`, JSON.stringify(data));

        // Update job history with completion
        const jobHistory = JSON.parse(localStorage.getItem('reelflow_history') || '[]');
        const updatedHistory = jobHistory.map((job: any) =>
          job.jobId === jobId ? { ...job, status: 'completed', completedAt: new Date().toISOString() } : job
        );
        localStorage.setItem('reelflow_history', JSON.stringify(updatedHistory));
      }
    } catch (err) {
      console.error('Fetch results error:', err);
      setError(err instanceof Error ? err.message : 'Failed to load results. Please refresh the page.');
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedStates({ ...copiedStates, [key]: true });
    setTimeout(() => {
      setCopiedStates({ ...copiedStates, [key]: false });
    }, 2000);
  };

  const handleAnalysisComplete = (moments: ViralMoment[]) => {
    setAnalyzedMoments(moments);
    setActiveTab('moments'); // Switch to moments tab to show results
  };

  if (!mounted) return null;

  const isDark = theme === 'dark';

  if (error || !results) {
    return (
      <div
        className={`min-h-screen flex items-center justify-center transition-colors duration-500 ${
          isDark ? 'bg-gray-950' : 'bg-gray-50'
        }`}
      >
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <p className="text-red-400 mb-4">{error || 'Results not found'}</p>
          <Link href="/repurpose" className="text-purple-400 hover:text-purple-300">
            ← Back to Repurpose
          </Link>
        </div>
      </div>
    );
  }

  // Determine if we should show processing or results
  const isProcessing = loading || !results || results.status !== 'completed' || !results.results;
  const data = results?.results;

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
          <div className="max-w-6xl mx-auto">
            <Link
              href="/repurpose"
              className={`flex items-center gap-2 mb-6 transition-colors duration-300 ${
                isDark ? 'text-purple-400 hover:text-purple-300' : 'text-purple-600 hover:text-purple-500'
              }`}
            >
              <ArrowRight className="w-4 h-4 rotate-180" />
              Back to Repurpose
            </Link>

            {isProcessing ? (
              <ProcessingState
                isDark={isDark}
                jobId={jobId}
                progress={results?.progress}
                message={results?.message}
              />
            ) : (
              <>
                <div className="text-center mb-12">
                  <div
                    className={`inline-flex items-center gap-2 px-6 py-3 rounded-full mb-6 backdrop-blur-xl border transition-all duration-300 ${
                      isDark
                        ? 'bg-green-500/10 border-green-500/20 text-green-300'
                        : 'bg-green-100 border-green-200 text-green-700'
                    }`}
                  >
                    <Sparkles className="w-4 h-4" />
                    <span className="text-sm font-medium">Reel Package Ready</span>
                  </div>

                  <h1
                    className={`text-5xl md:text-6xl font-bold mb-4 leading-tight ${
                      isDark ? 'text-white' : 'text-gray-900'
                    }`}
                  >
                    Your Content is{' '}
                    <span className="bg-linear-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent animate-gradient">
                      Ready
                    </span>
                  </h1>

                  <p className={`text-lg md:text-xl ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                    Successfully repurposed into multiple formats
                  </p>
                </div>

                {/* Stats Overview */}
                <StatsOverview isDark={isDark} stats={data?.stats} />
              </>
            )}
          </div>
        </header>

        {/* Tab Navigation */}
        {!isProcessing && (
          <div className="max-w-6xl mx-auto px-6 mb-8">
            <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
              <TabNavigation
                isDark={isDark}
                activeTab={activeTab}
                onTabChange={setActiveTab}
              />

              {/* Language Selector */}
              <LanguageSelector
                isDark={isDark}
                languages={languages}
                selectedLanguage={selectedLanguage}
                translating={translating}
                onLanguageChange={handleLanguageChange}
              />
            </div>
          </div>
        )}

        {/* Tab Content */}
        {!isProcessing && (
          <div className="max-w-6xl mx-auto px-6 pb-16">
            {activeTab === 'summary' && (
              <div className="space-y-8">
                <InteractiveMindMap
                  isDark={isDark}
                  data={data}
                  languages={languages}
                  selectedLanguage={selectedLanguage}
                />
                
                {/* Transcript Summary */}
                <TranscriptSummary
                  isDark={isDark}
                  transcript={getContent().transcript}
                />
              </div>
            )}

            {activeTab === 'transcript' && (
              <div className="space-y-8">
                <TranscriptTab
                  isDark={isDark}
                  transcript={getContent().transcript}
                  selectedLanguage={selectedLanguage}
                  languages={languages}
                  copiedStates={copiedStates}
                  onCopy={copyToClipboard}
                />
                
                {/* Transcript Analyzer */}
                <TranscriptAnalyzer
                  isDark={isDark}
                  transcript={getContent().transcript}
                  onAnalysisComplete={handleAnalysisComplete}
                />
              </div>
            )}

            {activeTab === 'moments' && (
              <ViralMomentsTab
                isDark={isDark}
                moments={analyzedMoments.length > 0 ? analyzedMoments : data?.moments}
                copiedStates={copiedStates}
                onCopy={copyToClipboard}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}