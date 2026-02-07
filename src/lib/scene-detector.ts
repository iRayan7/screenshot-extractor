/**
 * Scene detection using pixel difference analysis.
 * Compares consecutive frames to detect significant UI changes.
 */

export interface FrameData {
  imageData: ImageData;
  timestamp: number;
}

/**
 * Calculate the percentage difference between two frames.
 * Returns a value from 0-100 representing how different the frames are.
 */
export function calculateFrameDifference(
  currentData: Uint8ClampedArray,
  previousData: Uint8ClampedArray
): number {
  if (currentData.length !== previousData.length) {
    throw new Error('Frame data length mismatch');
  }

  let totalDiff = 0;
  const pixelCount = currentData.length / 4; // RGBA = 4 values per pixel

  for (let i = 0; i < currentData.length; i += 4) {
    // Compare RGB channels (skip alpha at i+3)
    const rDiff = Math.abs(currentData[i] - previousData[i]);
    const gDiff = Math.abs(currentData[i + 1] - previousData[i + 1]);
    const bDiff = Math.abs(currentData[i + 2] - previousData[i + 2]);

    totalDiff += rDiff + gDiff + bDiff;
  }

  // Max possible difference: 255 * 3 channels * pixelCount
  const maxDiff = 255 * 3 * pixelCount;
  return (totalDiff / maxDiff) * 100;
}

/**
 * Determine if a scene change should be detected based on the difference
 * and time since last capture.
 */
export function shouldCaptureFrame(
  difference: number,
  threshold: number,
  timeSinceLastCapture: number,
  minSceneDuration: number
): boolean {
  return difference >= threshold && timeSinceLastCapture >= minSceneDuration;
}

/**
 * Create a downscaled canvas for efficient frame comparison.
 */
export function createComparisonCanvas(
  targetWidth: number
): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });

  if (!ctx) {
    throw new Error('Failed to create canvas context');
  }

  canvas.width = targetWidth;
  // Height will be set dynamically based on video aspect ratio

  return { canvas, ctx };
}

/**
 * Get pixel data from a video frame at the specified dimensions.
 */
export function getFramePixelData(
  video: HTMLVideoElement,
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  targetWidth: number
): ImageData {
  // Calculate proportional height
  const aspectRatio = video.videoHeight / video.videoWidth;
  const targetHeight = Math.round(targetWidth * aspectRatio);

  // Resize canvas if needed
  if (canvas.height !== targetHeight) {
    canvas.height = targetHeight;
  }

  // Draw video frame to canvas (downscaled)
  ctx.drawImage(video, 0, 0, targetWidth, targetHeight);

  // Get pixel data
  return ctx.getImageData(0, 0, targetWidth, targetHeight);
}
