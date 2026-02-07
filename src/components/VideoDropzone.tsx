'use client';

import { useCallback, useState, useRef } from 'react';
import { VideoMetadata } from '@/types';

interface VideoDropzoneProps {
  onFileSelect: (file: File) => void;
  videoMetadata: VideoMetadata | null;
  disabled?: boolean;
}

const ACCEPTED_FORMATS = ['video/mp4', 'video/webm', 'video/quicktime', 'video/x-matroska'];
const MAX_SIZE_BYTES = 2 * 1024 * 1024 * 1024; // 2GB

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  if (mins >= 60) {
    const hours = Math.floor(mins / 60);
    const remainingMins = mins % 60;
    return `${hours}:${remainingMins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function VideoDropzone({ onFileSelect, videoMetadata, disabled }: VideoDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateFile = useCallback((file: File): string | null => {
    if (!ACCEPTED_FORMATS.includes(file.type)) {
      return 'Invalid file format. Please upload MP4, WebM, MOV, or MKV.';
    }
    if (file.size > MAX_SIZE_BYTES) {
      return `File too large. Maximum size is ${formatFileSize(MAX_SIZE_BYTES)}.`;
    }
    return null;
  }, []);

  const handleFile = useCallback(
    (file: File) => {
      const validationError = validateFile(file);
      if (validationError) {
        setError(validationError);
        return;
      }
      setError(null);
      onFileSelect(file);
    },
    [onFileSelect, validateFile]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);

      if (disabled) return;

      const files = e.dataTransfer.files;
      if (files.length > 0) {
        handleFile(files[0]);
      }
    },
    [handleFile, disabled]
  );

  const handleClick = useCallback(() => {
    if (!disabled) {
      fileInputRef.current?.click();
    }
  }, [disabled]);

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (files && files.length > 0) {
        handleFile(files[0]);
      }
    },
    [handleFile]
  );

  // Show video preview if loaded
  if (videoMetadata) {
    return (
      <div className="w-full rounded-lg border border-gray-200 bg-gray-50 overflow-hidden">
        <div className="aspect-video relative bg-black">
          <video
            src={videoMetadata.url}
            className="w-full h-full object-contain"
            controls
            preload="metadata"
          />
        </div>
        <div className="p-4 flex flex-wrap gap-4 text-sm text-gray-600">
          <div>
            <span className="font-medium text-gray-900">File:</span>{' '}
            {videoMetadata.file.name}
          </div>
          <div>
            <span className="font-medium text-gray-900">Duration:</span>{' '}
            {formatDuration(videoMetadata.duration)}
          </div>
          <div>
            <span className="font-medium text-gray-900">Resolution:</span>{' '}
            {videoMetadata.width} x {videoMetadata.height}
          </div>
          <div>
            <span className="font-medium text-gray-900">Size:</span>{' '}
            {formatFileSize(videoMetadata.file.size)}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={handleClick}
      className={`
        w-full rounded-lg border-2 border-dashed p-12
        flex flex-col items-center justify-center gap-4
        transition-colors cursor-pointer
        ${isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400 bg-gray-50'}
        ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
      `}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="video/mp4,video/webm,video/quicktime,video/x-matroska"
        onChange={handleFileChange}
        className="hidden"
        disabled={disabled}
      />

      <svg
        className={`w-16 h-16 ${isDragging ? 'text-blue-500' : 'text-gray-400'}`}
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
        />
      </svg>

      <div className="text-center">
        <p className="text-lg font-medium text-gray-700">
          {isDragging ? 'Drop your video here' : 'Drag and drop your screen recording'}
        </p>
        <p className="text-sm text-gray-500 mt-1">or click to browse</p>
      </div>

      <p className="text-xs text-gray-400">
        Supports MP4, WebM, MOV, MKV (max 2GB)
      </p>

      {error && (
        <div className="text-red-600 text-sm bg-red-50 px-4 py-2 rounded-md">
          {error}
        </div>
      )}
    </div>
  );
}
