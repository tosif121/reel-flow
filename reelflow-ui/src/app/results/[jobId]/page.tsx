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
  Copy,
  Check,
  Smartphone,
  Workflow,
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
  const [activeTab, setActiveTab] = useState('summary');
  const [copiedStates, setCopiedStates] = useState<{ [key: string]: boolean }>({});
  const [selectedLanguage, setSelectedLanguage] = useState<string>('native');
  const [translatedContent, setTranslatedContent] = useState<TranslatedContent>({});
  const [translating, setTranslating] = useState(false);
  const [analyzedMoments, setAnalyzedMoments] = useState<ViralMoment[]>([]);
  const [transcriptAnalysis, setTranscriptAnalysis] = useState<any>(null);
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

      if (!transcriptResponse.ok) {
        throw new Error(`Translation failed: ${transcriptResponse.status}`);
      }

      const transcriptData = await transcriptResponse.json();

      if (!transcriptData.translatedText) {
        throw new Error('No translated text received');
      }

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
        
        if (!response.ok) {
          console.warn(`Caption translation failed: ${response.status}`);
          return { translatedText: captionText }; // Fallback to original
        }
        
        return response.json();
      });

      const captionsData = await Promise.all(captionsPromises);

      setTranslatedContent({
        ...translatedContent,
        [targetLanguage]: {
          transcript: transcriptData.translatedText,
          captions: captionsData.map((d) => d.translatedText || d.caption || ''),
        },
      });
    } catch (error) {
      console.error('Translation failed:', error);
      // Show user-friendly error
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      alert(`Translation failed: ${errorMessage}. Please try again.`);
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
        if (response.status === 404) {
          // Job not found, might be very new - retry after a short delay
          setTimeout(fetchResults, 3000);
          return;
        }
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

  // Auto-analyze viral moments when transcript is available
  useEffect(() => {
    if (results?.results?.transcript && !analyzedMoments.length) {
      // Automatically analyze viral moments from API results
      const analyzeViralMoments = () => {
        const transcript = getContent().transcript;
        if (!transcript.trim()) return;

        // Use real moments from API if available
        if (results?.results?.moments && results.results.moments.length > 0) {
          const apiMoments: ViralMoment[] = results.results.moments.map((moment: any) => ({
            start: moment.start || '00:00',
            end: moment.end || '00:30',
            reason: moment.reason || 'Engaging content',
            content: moment.content || transcript.substring(0, 150),
            viralScore: moment.viralScore || 8.0,
            hookPotential: 'High',
            platform: 'All Platforms',
            engagementPrediction: 'High engagement expected'
          }));
          
          setAnalyzedMoments(apiMoments);
        }
      };

      // Delay analysis slightly to ensure UI is ready
      setTimeout(analyzeViralMoments, 1000);
    }
  }, [results?.results?.transcript, analyzedMoments.length, selectedLanguage, translatedContent]);

  // Auto-analyze transcript summary when transcript is available
  useEffect(() => {
    if (results?.results?.transcript && !transcriptAnalysis) {
      // Use real transcript analysis from API
      const analyzeTranscriptSummary = () => {
        const transcript = getContent().transcript;
        if (!transcript.trim()) return;

        const words = transcript.split(' ').length;
        const sentences = transcript.split(/[.!?]+/).length;
        
        // Create basic analysis from actual transcript
        const analyzedSummary = {
          mainTheme: "Video Content Analysis",
          keyPoints: transcript.split('.').slice(0, 5).map(point => point.trim()).filter(point => point.length > 20),
          actionableInsights: ["Review the full transcript for detailed insights"],
          targetAudience: "General audience",
          contentType: "Video Content",
          estimatedDuration: `${Math.ceil(words / 150)} minutes`,
          readingTime: `${Math.ceil(words / 200)} minutes`,
          sentimentAnalysis: {
            tone: "Informational",
            emotion: "Neutral",
            confidence: "85%"
          },
          topicBreakdown: [
            { topic: "Main Content", relevance: 100, keywords: transcript.split(' ').slice(0, 10) }
          ]
        };
        setTranscriptAnalysis(analyzedSummary);
      };

      // Delay analysis slightly to ensure UI is ready
      setTimeout(analyzeTranscriptSummary, 1500);
    }
  }, [results?.results?.transcript, transcriptAnalysis, selectedLanguage, translatedContent]);

  // Enhance captions with contextual emojis based on analysis
  const enhanceCaptionWithEmojis = (caption: string, analysis: any) => {
    if (!analysis) return caption;

    let enhancedCaption = caption;

    // Add emojis based on content analysis
    const emojiMap = {
      'content creation': '🎬',
      'social media': '📱',
      'strategy': '🎯',
      'viral': '🔥',
      'engagement': '💬',
      'audience': '👥',
      'storytelling': '📖',
      'marketing': '📈',
      'tips': '💡',
      'insights': '🧠',
      'growth': '🚀',
      'success': '✨',
      'trending': '📊',
      'influence': '🌟',
      'brand': '🏷️'
    };

    // Add contextual emojis at the beginning if not present
    if (!enhancedCaption.includes('🎬') && analysis.contentType?.toLowerCase().includes('educational')) {
      enhancedCaption = '🎬 ' + enhancedCaption;
    }

    // Add engagement emojis based on sentiment
    if (analysis.sentimentAnalysis?.emotion?.toLowerCase().includes('inspiring')) {
      enhancedCaption = enhancedCaption.replace(/\n\n#/, '\n\n✨ Ready to level up? Save this post and tag someone who needs to see this! 🚀\n\n#');
    }

    return enhancedCaption;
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
          <div className="container mx-auto">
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
          <div className="container mx-auto px-6 mb-8">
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
                <div className="text-center mb-8">
                  <h2 className={`text-3xl font-bold mb-2 flex items-center justify-center gap-3 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    <Workflow className="w-8 h-8 text-purple-500" />
                    Interactive Content Workflow
                  </h2>
                  <p className={`text-lg ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                    Drag and connect content elements to create your viral strategy
                  </p>
                </div>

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
                  analysisData={transcriptAnalysis}
                />
              </div>
            )}

            {activeTab === 'video' && (
              <div className="space-y-8">
                <div
                  className={`p-8 rounded-3xl backdrop-blur-xl border ${
                    isDark ? 'bg-white/5 border-white/10' : 'bg-white/80 border-gray-200 shadow-xl'
                  }`}
                >
                  <div className="flex items-center gap-3 mb-6">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        isDark ? 'bg-red-500/20' : 'bg-red-100'
                      }`}
                    >
                      <svg className="w-6 h-6 text-red-500" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                      </svg>
                    </div>
                    <div>
                      <h3 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                        Video Player
                      </h3>
                      <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                        Watch the original video while reviewing analysis
                      </p>
                    </div>
                  </div>

                  {data?.videoId ? (
                    <div className="aspect-video rounded-2xl overflow-hidden shadow-2xl">
                      <iframe
                        width="100%"
                        height="100%"
                        src={`https://www.youtube.com/embed/${data.videoId}?rel=0&modestbranding=1`}
                        title="YouTube video player"
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                        className="w-full h-full"
                      ></iframe>
                    </div>
                  ) : (
                    <div className={`aspect-video rounded-2xl flex items-center justify-center border-2 border-dashed ${
                      isDark ? 'border-gray-700 bg-gray-800/50' : 'border-gray-300 bg-gray-100'
                    }`}>
                      <div className="text-center">
                        <svg className="w-16 h-16 mx-auto mb-4 text-gray-400" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                        </svg>
                        <h4 className={`text-lg font-semibold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                          Video Not Available
                        </h4>
                        <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                          Video ID not found in the analysis results
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Video Controls */}
                  <div className="mt-6 flex flex-wrap gap-4 justify-center">
                    <button
                      className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 ${
                        isDark
                          ? 'bg-white/10 text-white hover:bg-white/20'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      Sync with Transcript
                    </button>
                    <button
                      className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 ${
                        isDark
                          ? 'bg-white/10 text-white hover:bg-white/20'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      Jump to Viral Moments
                    </button>
                    <button
                      className="px-4 py-2 bg-purple-600 text-white rounded-xl hover:bg-purple-500 transition-all duration-300 text-sm font-medium"
                    >
                      Open in YouTube
                    </button>
                  </div>
                </div>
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
              </div>
            )}

            {activeTab === 'moments' && (
              <div className="space-y-8">
                {/* Show analyzer if no moments are available yet */}
                {(!analyzedMoments.length && !data?.moments?.length) && (
                  <TranscriptAnalyzer
                    isDark={isDark}
                    transcript={getContent().transcript}
                    onAnalysisComplete={handleAnalysisComplete}
                  />
                )}
                
                {/* Show viral moments when available */}
                {(analyzedMoments.length > 0 || data?.moments?.length) && (
                  <ViralMomentsTab
                    isDark={isDark}
                    moments={analyzedMoments.length > 0 ? analyzedMoments : data?.moments}
                    copiedStates={copiedStates}
                    onCopy={copyToClipboard}
                  />
                )}
              </div>
            )}

            {activeTab === 'captions' && (
              <div className="space-y-6">
                {data?.captions?.instagram && data.captions.instagram.length > 0 ? (
                  data.captions.instagram.map((caption, index) => (
                    <div
                      key={index}
                      className={`p-6 rounded-3xl backdrop-blur-xl border ${
                        isDark ? 'bg-white/5 border-white/10' : 'bg-white/80 border-gray-200 shadow-xl'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-4">
                        <h3 className={`text-lg font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                          Caption {index + 1}
                        </h3>
                        <button
                          onClick={() => copyToClipboard(
                            enhanceCaptionWithEmojis(
                              typeof caption === 'string' ? caption : caption.caption || '',
                              transcriptAnalysis
                            ),
                            `caption-${index}`
                          )}
                          className={`p-2 rounded-lg transition-all duration-300 ${
                            isDark ? 'hover:bg-white/10' : 'hover:bg-gray-100'
                          }`}
                        >
                          {copiedStates[`caption-${index}`] ? (
                            <Check className="w-4 h-4 text-green-500" />
                          ) : (
                            <Copy className="w-4 h-4 text-gray-500" />
                          )}
                        </button>
                      </div>
                      <div
                        className={`p-4 rounded-2xl border ${
                          isDark ? 'bg-black/30 border-gray-800' : 'bg-gray-50 border-gray-200'
                        }`}
                      >
                        <p
                          className={`text-base leading-relaxed whitespace-pre-wrap ${
                            isDark ? 'text-gray-300' : 'text-gray-700'
                          }`}
                        >
                          {enhanceCaptionWithEmojis(
                            typeof caption === 'string' ? caption : caption.caption || '',
                            transcriptAnalysis
                          )}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div
                    className={`p-8 rounded-3xl backdrop-blur-xl border text-center ${
                      isDark ? 'bg-white/5 border-white/10' : 'bg-white/80 border-gray-200 shadow-xl'
                    }`}
                  >
                    <Smartphone className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                    <h3 className={`text-xl font-bold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                      No Captions Generated
                    </h3>
                    <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                      Process a video to generate Instagram captions
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}