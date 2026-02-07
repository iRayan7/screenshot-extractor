'use client';

import { useState, useCallback } from 'react';
import { Screenshot } from '@/types';
import { ScreenshotCard } from './ScreenshotCard';
import { downloadScreenshot, downloadScreenshotsAsZip, generateZipFilename } from '@/lib/zip-creator';

interface ScreenshotGalleryProps {
  screenshots: Screenshot[];
  selectedIds: Set<string>;
  onToggleSelect: (id: string) => void;
  onSelectAll: () => void;
  onClearSelection: () => void;
  onRemoveSelected: () => void;
  videoName?: string;
}

export function ScreenshotGallery({
  screenshots,
  selectedIds,
  onToggleSelect,
  onSelectAll,
  onClearSelection,
  onRemoveSelected,
  videoName,
}: ScreenshotGalleryProps) {
  const [viewingScreenshot, setViewingScreenshot] = useState<Screenshot | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);

  const handleDownloadSelected = useCallback(async () => {
    const selectedScreenshots = screenshots.filter((s) => selectedIds.has(s.id));
    if (selectedScreenshots.length === 0) return;

    setIsDownloading(true);
    setDownloadProgress(0);

    try {
      await downloadScreenshotsAsZip(
        selectedScreenshots,
        generateZipFilename(videoName),
        (progress) => setDownloadProgress(progress.percent)
      );
    } finally {
      setIsDownloading(false);
      setDownloadProgress(0);
    }
  }, [screenshots, selectedIds, videoName]);

  const handleDownloadAll = useCallback(async () => {
    if (screenshots.length === 0) return;

    setIsDownloading(true);
    setDownloadProgress(0);

    try {
      await downloadScreenshotsAsZip(
        screenshots,
        generateZipFilename(videoName),
        (progress) => setDownloadProgress(progress.percent)
      );
    } finally {
      setIsDownloading(false);
      setDownloadProgress(0);
    }
  }, [screenshots, videoName]);

  const handleDownloadSingle = useCallback((screenshot: Screenshot, index: number) => {
    downloadScreenshot(screenshot, index);
  }, []);

  if (screenshots.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-gray-50 rounded-lg">
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-600">
            {screenshots.length} screenshot{screenshots.length !== 1 ? 's' : ''}
            {selectedIds.size > 0 && (
              <span className="ml-2 text-blue-600">
                ({selectedIds.size} selected)
              </span>
            )}
          </span>

          <div className="flex gap-2">
            <button
              onClick={onSelectAll}
              className="text-sm text-blue-600 hover:text-blue-800"
            >
              Select All
            </button>
            {selectedIds.size > 0 && (
              <button
                onClick={onClearSelection}
                className="text-sm text-gray-500 hover:text-gray-700"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {selectedIds.size > 0 && (
            <>
              <button
                onClick={onRemoveSelected}
                className="px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 rounded-md transition-colors"
              >
                Remove Selected
              </button>
              <button
                onClick={handleDownloadSelected}
                disabled={isDownloading}
                className="px-3 py-1.5 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                {isDownloading ? `Downloading ${downloadProgress}%` : `Download Selected (${selectedIds.size})`}
              </button>
            </>
          )}
          <button
            onClick={handleDownloadAll}
            disabled={isDownloading}
            className="px-3 py-1.5 text-sm bg-gray-900 text-white rounded-md hover:bg-gray-800 disabled:opacity-50 transition-colors"
          >
            {isDownloading && selectedIds.size === 0
              ? `Downloading ${downloadProgress}%`
              : 'Download All as ZIP'}
          </button>
        </div>
      </div>

      {/* Gallery Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
        {screenshots.map((screenshot, index) => (
          <ScreenshotCard
            key={screenshot.id}
            screenshot={screenshot}
            index={index + 1}
            isSelected={selectedIds.has(screenshot.id)}
            onToggleSelect={() => onToggleSelect(screenshot.id)}
            onView={() => setViewingScreenshot(screenshot)}
            onDownload={() => handleDownloadSingle(screenshot, index + 1)}
          />
        ))}
      </div>

      {/* Modal */}
      {viewingScreenshot && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setViewingScreenshot(null)}
        >
          <button
            className="absolute top-4 right-4 text-white/80 hover:text-white p-2"
            onClick={() => setViewingScreenshot(null)}
          >
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <img
            src={viewingScreenshot.dataUrl}
            alt="Full size screenshot"
            className="max-w-full max-h-full object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
