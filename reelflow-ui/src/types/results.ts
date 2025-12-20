export interface ViralMoment {
  start: string;
  end: string;
  reason: string;
  content: string;
  viralScore: number;
  hookPotential?: string;
  platform?: string;
  engagementPrediction?: string;
}

export interface JobResults {
  jobId: string;
  videoId?: string;
  status: string;
  progress?: number;
  message?: string;
  results?: {
    videoId?: string;
    transcript?: string;
    moments?: ViralMoment[];
    captions?: {
      instagram: Array<string | { caption: string }>;
    };
    stats?: {
      transcriptWordCount: number;
      momentsFound: number;
      captionsGenerated: {
        instagram: number;
      };
    };
  };
}

export interface Language {
  code: string;
  name: string;
  flag: string;
}

export interface TranslatedContent {
  [key: string]: {
    transcript: string;
    captions: string[];
  };
}