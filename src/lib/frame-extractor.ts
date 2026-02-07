/**
 * Frame extraction utilities using Canvas API.
 * Handles video seeking, frame capture, and blob generation.
 */

import { v4 as uuidv4 } from 'uuid';
import { Screenshot, ProcessingConfig, VideoMetadata } from '@/types';
import {
  calculateFrameDifference,
  shouldCaptureFrame,
  createComparisonCanvas,
  getFramePixelData,
} from './scene-detector';

export interface ExtractionCallbacks {
  onProgress: (progress: number, currentTime: number) => void;
  onScreenshot: (screenshot: Screenshot) => void;
  onComplete: () => void;
  onError: (error: string) => void;
}

/**
 * Create a video element from a file URL.
 */
export function createVideoElement(url: string): Promise<HTMLVideoElement> {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    video.preload = 'auto';
    video.muted = true;
    video.playsInline = true;

    video.onloadedmetadata = () => {
      resolve(video);
    };

    video.onerror = () => {
      reject(new Error('Failed to load video'));
    };

    video.src = url;
  });
}

/**
 * Get video metadata from a video element.
 */
export function getVideoMetadata(
  video: HTMLVideoElement,
  file: File,
  url: string
): VideoMetadata {
  return {
    file,
    url,
    duration: video.duration,
    width: video.videoWidth,
    height: video.videoHeight,
  };
}

/**
 * Seek video to a specific timestamp and wait for the frame to be ready.
 */
function seekToTime(video: HTMLVideoElement, time: number): Promise<void> {
  return new Promise((resolve, reject) => {
    const onSeeked = () => {
      video.removeEventListener('seeked', onSeeked);
      video.removeEventListener('error', onError);
      resolve();
    };

    const onError = () => {
      video.removeEventListener('seeked', onSeeked);
      video.removeEventListener('error', onError);
      reject(new Error(`Failed to seek to ${time}`));
    };

    video.addEventListener('seeked', onSeeked);
    video.addEventListener('error', onError);
    video.currentTime = time;
  });
}

/**
 * Capture the current video frame as a PNG blob.
 */
function captureFrame(
  video: HTMLVideoElement,
  captureCanvas: HTMLCanvasElement,
  captureCtx: CanvasRenderingContext2D
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    // Ensure canvas matches video dimensions
    captureCanvas.width = video.videoWidth;
    captureCanvas.height = video.videoHeight;

    // Draw video frame to canvas
    captureCtx.drawImage(video, 0, 0);

    // Convert to blob
    captureCanvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('Failed to create blob from canvas'));
        }
      },
      'image/png',
      1.0
    );
  });
}

/**
 * Main extraction function - processes video and extracts screenshots at scene changes.
 */
export async function extractScreenshots(
  videoMetadata: VideoMetadata,
  config: ProcessingConfig,
  callbacks: ExtractionCallbacks,
  abortSignal?: AbortSignal
): Promise<void> {
  const { url, duration } = videoMetadata;
  const { threshold, minSceneDuration, sampleRate, comparisonWidth } = config;

  // Create video element
  const video = await createVideoElement(url);

  // Create canvases
  const { canvas: comparisonCanvas, ctx: comparisonCtx } =
    createComparisonCanvas(comparisonWidth);

  const captureCanvas = document.createElement('canvas');
  const captureCtx = captureCanvas.getContext('2d');

  if (!captureCtx) {
    callbacks.onError('Failed to create capture canvas context');
    return;
  }

  // Calculate sample interval
  const sampleInterval = 1 / sampleRate;
  const totalSamples = Math.floor(duration / sampleInterval);

  let previousFrameData: Uint8ClampedArray | null = null;
  let lastCaptureTime = -minSceneDuration; // Allow capture at time 0
  let isFirstFrame = true;

  try {
    for (let i = 0; i <= totalSamples; i++) {
      // Check for abort
      if (abortSignal?.aborted) {
        return;
      }

      const currentTime = i * sampleInterval;

      // Don't seek beyond video duration
      if (currentTime > duration) {
        break;
      }

      // Seek to current time
      await seekToTime(video, currentTime);

      // Get current frame data for comparison
      const currentFrameImageData = getFramePixelData(
        video,
        comparisonCanvas,
        comparisonCtx,
        comparisonWidth
      );
      const currentFrameData = currentFrameImageData.data;

      // Calculate difference (skip first frame)
      let difference = 0;
      if (previousFrameData && !isFirstFrame) {
        difference = calculateFrameDifference(currentFrameData, previousFrameData);
      }

      // Check if we should capture this frame
      const timeSinceLastCapture = currentTime - lastCaptureTime;
      const shouldCapture =
        isFirstFrame ||
        shouldCaptureFrame(difference, threshold, timeSinceLastCapture, minSceneDuration);

      if (shouldCapture) {
        // Capture full-resolution frame
        const blob = await captureFrame(video, captureCanvas, captureCtx);
        const dataUrl = URL.createObjectURL(blob);

        const screenshot: Screenshot = {
          id: uuidv4(),
          timestamp: currentTime,
          blob,
          dataUrl,
          width: video.videoWidth,
          height: video.videoHeight,
          sceneChangeScore: isFirstFrame ? 100 : difference,
        };

        callbacks.onScreenshot(screenshot);
        lastCaptureTime = currentTime;
      }

      // Store current frame for next comparison
      previousFrameData = new Uint8ClampedArray(currentFrameData);
      isFirstFrame = false;

      // Report progress
      const progress = Math.min(100, Math.round((i / totalSamples) * 100));
      callbacks.onProgress(progress, currentTime);
    }

    callbacks.onComplete();
  } catch (error) {
    callbacks.onError(error instanceof Error ? error.message : 'Unknown error occurred');
  }
}

/**
 * Format timestamp to MM:SS format for display.
 */
export function formatTimestamp(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Generate a filename for a screenshot based on its timestamp.
 */
export function generateScreenshotFilename(timestamp: number, index: number): string {
  const timeStr = formatTimestamp(timestamp).replace(':', '-');
  return `screenshot_${index.toString().padStart(3, '0')}_${timeStr}.png`;
}
