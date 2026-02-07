'use client';

import { useState, useCallback, useRef } from 'react';
import {
  Screenshot,
  VideoMetadata,
  ProcessingConfig,
  ProcessingProgress,
  DEFAULT_CONFIG,
} from '@/types';
import {
  createVideoElement,
  getVideoMetadata,
  extractScreenshots,
} from '@/lib/frame-extractor';

interface UseVideoProcessorReturn {
  // State
  videoMetadata: VideoMetadata | null;
  screenshots: Screenshot[];
  progress: ProcessingProgress;
  config: ProcessingConfig;
  selectedIds: Set<string>;

  // Actions
  loadVideo: (file: File) => Promise<void>;
  startProcessing: () => Promise<void>;
  cancelProcessing: () => void;
  reset: () => void;
  updateConfig: (updates: Partial<ProcessingConfig>) => void;
  toggleSelection: (id: string) => void;
  selectAll: () => void;
  clearSelection: () => void;
  removeScreenshots: (ids: string[]) => void;
}

const initialProgress: ProcessingProgress = {
  status: 'idle',
  progress: 0,
  currentTime: 0,
  error: null,
  screenshotsCount: 0,
};

export function useVideoProcessor(): UseVideoProcessorReturn {
  const [videoMetadata, setVideoMetadata] = useState<VideoMetadata | null>(null);
  const [screenshots, setScreenshots] = useState<Screenshot[]>([]);
  const [progress, setProgress] = useState<ProcessingProgress>(initialProgress);
  const [config, setConfig] = useState<ProcessingConfig>(DEFAULT_CONFIG);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const abortControllerRef = useRef<AbortController | null>(null);

  // Load video and get metadata
  const loadVideo = useCallback(async (file: File) => {
    setProgress((prev) => ({ ...prev, status: 'loading', error: null }));

    try {
      const url = URL.createObjectURL(file);
      const video = await createVideoElement(url);
      const metadata = getVideoMetadata(video, file, url);

      setVideoMetadata(metadata);
      setScreenshots([]);
      setSelectedIds(new Set());
      setProgress(initialProgress);
    } catch (error) {
      setProgress((prev) => ({
        ...prev,
        status: 'error',
        error: error instanceof Error ? error.message : 'Failed to load video',
      }));
    }
  }, []);

  // Start processing the video
  const startProcessing = useCallback(async () => {
    if (!videoMetadata) {
      setProgress((prev) => ({
        ...prev,
        status: 'error',
        error: 'No video loaded',
      }));
      return;
    }

    // Clear previous screenshots and create new abort controller
    setScreenshots([]);
    setSelectedIds(new Set());
    abortControllerRef.current = new AbortController();

    setProgress({
      status: 'processing',
      progress: 0,
      currentTime: 0,
      error: null,
      screenshotsCount: 0,
    });

    await extractScreenshots(
      videoMetadata,
      config,
      {
        onProgress: (progressPercent, currentTime) => {
          setProgress((prev) => ({
            ...prev,
            progress: progressPercent,
            currentTime,
          }));
        },
        onScreenshot: (screenshot) => {
          setScreenshots((prev) => [...prev, screenshot]);
          setProgress((prev) => ({
            ...prev,
            screenshotsCount: prev.screenshotsCount + 1,
          }));
        },
        onComplete: () => {
          setProgress((prev) => ({
            ...prev,
            status: 'complete',
            progress: 100,
          }));
        },
        onError: (error) => {
          setProgress((prev) => ({
            ...prev,
            status: 'error',
            error,
          }));
        },
      },
      abortControllerRef.current.signal
    );
  }, [videoMetadata, config]);

  // Cancel ongoing processing
  const cancelProcessing = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setProgress((prev) => ({
        ...prev,
        status: 'cancelled',
      }));
    }
  }, []);

  // Reset everything
  const reset = useCallback(() => {
    // Revoke object URLs to free memory
    if (videoMetadata?.url) {
      URL.revokeObjectURL(videoMetadata.url);
    }
    screenshots.forEach((s) => URL.revokeObjectURL(s.dataUrl));

    // Cancel any ongoing processing
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    setVideoMetadata(null);
    setScreenshots([]);
    setProgress(initialProgress);
    setSelectedIds(new Set());
  }, [videoMetadata, screenshots]);

  // Update configuration
  const updateConfig = useCallback((updates: Partial<ProcessingConfig>) => {
    setConfig((prev) => ({ ...prev, ...updates }));
  }, []);

  // Selection management
  const toggleSelection = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const selectAll = useCallback(() => {
    setSelectedIds(new Set(screenshots.map((s) => s.id)));
  }, [screenshots]);

  const clearSelection = useCallback(() => {
    setSelectedIds(new Set());
  }, []);

  // Remove screenshots
  const removeScreenshots = useCallback((ids: string[]) => {
    const idsSet = new Set(ids);

    // Revoke URLs for removed screenshots
    screenshots
      .filter((s) => idsSet.has(s.id))
      .forEach((s) => URL.revokeObjectURL(s.dataUrl));

    setScreenshots((prev) => prev.filter((s) => !idsSet.has(s.id)));
    setSelectedIds((prev) => {
      const next = new Set(prev);
      ids.forEach((id) => next.delete(id));
      return next;
    });
  }, [screenshots]);

  return {
    videoMetadata,
    screenshots,
    progress,
    config,
    selectedIds,
    loadVideo,
    startProcessing,
    cancelProcessing,
    reset,
    updateConfig,
    toggleSelection,
    selectAll,
    clearSelection,
    removeScreenshots,
  };
}
