'use client';

import { Screenshot } from '@/types';
import { formatTimestamp } from '@/lib/frame-extractor';

interface ScreenshotCardProps {
  screenshot: Screenshot;
  index: number;
  isSelected: boolean;
  onToggleSelect: () => void;
  onView: () => void;
  onDownload: () => void;
}

export function ScreenshotCard({
  screenshot,
  index,
  isSelected,
  onToggleSelect,
  onView,
  onDownload,
}: ScreenshotCardProps) {
  return (
    <div
      className={`
        relative group rounded-lg overflow-hidden border-2 transition-all
        ${isSelected ? 'border-blue-500 ring-2 ring-blue-200' : 'border-gray-200 hover:border-gray-300'}
      `}
    >
      {/* Checkbox */}
      <div className="absolute top-1 left-1 z-10">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={onToggleSelect}
          className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
        />
      </div>

      {/* Index badge */}
      <div className="absolute top-1 right-1 z-10 bg-black/70 text-white text-[10px] px-1.5 py-0.5 rounded">
        #{index}
      </div>

      {/* Screenshot image */}
      <div
        className="bg-gray-100 cursor-pointer"
        onClick={onView}
      >
        <img
          src={screenshot.dataUrl}
          alt={`Screenshot at ${formatTimestamp(screenshot.timestamp)}`}
          className="w-full h-auto object-contain"
          loading="lazy"
        />
      </div>

      {/* Info bar */}
      <div className="p-1.5 bg-white border-t border-gray-100">
        <div className="flex items-center justify-between">
          <div className="text-xs">
            <span className="font-medium text-gray-900">
              {formatTimestamp(screenshot.timestamp)}
            </span>
          </div>
          <button
            onClick={onDownload}
            className="p-1 rounded hover:bg-gray-100 text-gray-500 hover:text-gray-700 transition-colors"
            title="Download screenshot"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
              />
            </svg>
          </button>
        </div>
      </div>

      {/* Hover overlay */}
      <div
        className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors pointer-events-none"
        style={{ bottom: '36px' }}
      />
    </div>
  );
}
