/**
 * ZIP creation utilities for batch downloading screenshots.
 */

import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { Screenshot } from '@/types';
import { generateScreenshotFilename } from './frame-extractor';

export interface ZipProgress {
  current: number;
  total: number;
  percent: number;
}

export type ProgressCallback = (progress: ZipProgress) => void;

/**
 * Create a ZIP file containing the provided screenshots.
 */
export async function createScreenshotsZip(
  screenshots: Screenshot[],
  onProgress?: ProgressCallback
): Promise<Blob> {
  const zip = new JSZip();
  const folder = zip.folder('screenshots');

  if (!folder) {
    throw new Error('Failed to create ZIP folder');
  }

  // Add each screenshot to the ZIP
  for (let i = 0; i < screenshots.length; i++) {
    const screenshot = screenshots[i];
    const filename = generateScreenshotFilename(screenshot.timestamp, i + 1);

    // Add blob to ZIP
    folder.file(filename, screenshot.blob);

    // Report progress
    if (onProgress) {
      onProgress({
        current: i + 1,
        total: screenshots.length,
        percent: Math.round(((i + 1) / screenshots.length) * 100),
      });
    }
  }

  // Generate ZIP blob
  const zipBlob = await zip.generateAsync({
    type: 'blob',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  });

  return zipBlob;
}

/**
 * Download screenshots as a ZIP file.
 */
export async function downloadScreenshotsAsZip(
  screenshots: Screenshot[],
  filename: string = 'screenshots.zip',
  onProgress?: ProgressCallback
): Promise<void> {
  const zipBlob = await createScreenshotsZip(screenshots, onProgress);
  saveAs(zipBlob, filename);
}

/**
 * Download a single screenshot as a PNG file.
 */
export function downloadScreenshot(screenshot: Screenshot, index: number): void {
  const filename = generateScreenshotFilename(screenshot.timestamp, index);
  saveAs(screenshot.blob, filename);
}

/**
 * Generate a timestamp-based ZIP filename.
 */
export function generateZipFilename(videoName?: string): string {
  const date = new Date();
  const dateStr = date.toISOString().split('T')[0];
  const baseName = videoName
    ? videoName.replace(/\.[^/.]+$/, '').replace(/[^a-zA-Z0-9]/g, '_')
    : 'video';
  return `${baseName}_screenshots_${dateStr}.zip`;
}
