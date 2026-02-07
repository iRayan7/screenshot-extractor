export interface Screenshot {
  id: string;
  timestamp: number; // Video time in seconds
  blob: Blob;
  dataUrl: string;
  width: number;
  height: number;
  sceneChangeScore: number; // Difference % that triggered capture
}

export interface VideoMetadata {
  file: File;
  url: string;
  duration: number;
  width: number;
  height: number;
}

export interface ProcessingConfig {
  threshold: number; // 5-50, default 25
  minSceneDuration: number; // 0.1-2s, default 0.5
  sampleRate: number; // 1-15fps, default 4
  comparisonWidth: number; // Width for downscaled comparison, default 160
}

export interface ProcessingProgress {
  status: 'idle' | 'loading' | 'processing' | 'complete' | 'error' | 'cancelled';
  progress: number; // 0-100
  currentTime: number;
  error: string | null;
  screenshotsCount: number;
}

export const DEFAULT_CONFIG: ProcessingConfig = {
  threshold: 25,
  minSceneDuration: 0.5,
  sampleRate: 4,
  comparisonWidth: 160,
};
