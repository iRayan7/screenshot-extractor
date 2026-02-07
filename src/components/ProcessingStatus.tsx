'use client';

import { ProcessingProgress } from '@/types';
import { formatTimestamp } from '@/lib/frame-extractor';

interface ProcessingStatusProps {
  progress: ProcessingProgress;
  videoDuration: number;
  onCancel: () => void;
}

export function ProcessingStatus({
  progress,
  videoDuration,
  onCancel,
}: ProcessingStatusProps) {
  const { status, progress: percent, currentTime, screenshotsCount, error } = progress;

  if (status === 'idle') {
    return null;
  }

  return (
    <div className="p-4 rounded-lg border border-gray-200 bg-white">
      {status === 'loading' && (
        <div className="flex items-center gap-3">
          <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <span className="text-gray-600">Loading video...</span>
        </div>
      )}

      {status === 'processing' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
              <span className="text-gray-700 font-medium">Processing video...</span>
            </div>
            <button
              onClick={onCancel}
              className="text-sm text-red-600 hover:text-red-800"
            >
              Cancel
            </button>
          </div>

          {/* Progress bar */}
          <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-600 transition-all duration-200"
              style={{ width: `${percent}%` }}
            />
          </div>

          <div className="flex justify-between text-sm text-gray-500">
            <span>
              {formatTimestamp(currentTime)} / {formatTimestamp(videoDuration)}
            </span>
            <span>{screenshotsCount} screenshots captured</span>
            <span>{percent}%</span>
          </div>
        </div>
      )}

      {status === 'complete' && (
        <div className="flex items-center gap-3 text-green-600">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          <span className="font-medium">
            Processing complete! {screenshotsCount} screenshots captured.
          </span>
        </div>
      )}

      {status === 'cancelled' && (
        <div className="flex items-center gap-3 text-yellow-600">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <span className="font-medium">
            Processing cancelled. {screenshotsCount} screenshots captured.
          </span>
        </div>
      )}

      {status === 'error' && (
        <div className="flex items-center gap-3 text-red-600">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
          <span className="font-medium">Error: {error}</span>
        </div>
      )}
    </div>
  );
}
