'use client';

import { useVideoProcessor } from '@/hooks/useVideoProcessor';
import { VideoDropzone } from '@/components/VideoDropzone';
import { ProcessingControls } from '@/components/ProcessingControls';
import { ProcessingStatus } from '@/components/ProcessingStatus';
import { ScreenshotGallery } from '@/components/ScreenshotGallery';

export default function Home() {
  const {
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
  } = useVideoProcessor();

  const isProcessing = progress.status === 'processing';
  const canProcess = videoMetadata && !isProcessing;
  const hasCompleted = progress.status === 'complete' || progress.status === 'cancelled';

  const handleRemoveSelected = () => {
    removeScreenshots(Array.from(selectedIds));
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Screenshot Extractor
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                Extract meaningful screenshots from screen recordings
              </p>
            </div>
            {videoMetadata && (
              <button
                onClick={reset}
                className="text-sm text-gray-600 hover:text-gray-900"
              >
                Start Over
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="space-y-6">
          {/* Video Upload */}
          <section>
            <VideoDropzone
              onFileSelect={loadVideo}
              videoMetadata={videoMetadata}
              disabled={isProcessing}
            />
          </section>

          {/* Processing Controls - only show when video is loaded */}
          {videoMetadata && (
            <section>
              <ProcessingControls
                config={config}
                onUpdateConfig={updateConfig}
                disabled={isProcessing}
              />
            </section>
          )}

          {/* Start Processing Button */}
          {canProcess && !hasCompleted && (
            <section className="flex justify-center">
              <button
                onClick={startProcessing}
                className="px-8 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
              >
                Extract Screenshots
              </button>
            </section>
          )}

          {/* Re-process button after completion */}
          {hasCompleted && videoMetadata && (
            <section className="flex justify-center">
              <button
                onClick={startProcessing}
                className="px-8 py-3 bg-gray-900 text-white font-medium rounded-lg hover:bg-gray-800 transition-colors"
              >
                Re-process with New Settings
              </button>
            </section>
          )}

          {/* Processing Status */}
          {progress.status !== 'idle' && videoMetadata && (
            <section>
              <ProcessingStatus
                progress={progress}
                videoDuration={videoMetadata.duration}
                onCancel={cancelProcessing}
              />
            </section>
          )}

          {/* Screenshots Gallery */}
          {screenshots.length > 0 && (
            <section>
              <ScreenshotGallery
                screenshots={screenshots}
                selectedIds={selectedIds}
                onToggleSelect={toggleSelection}
                onSelectAll={selectAll}
                onClearSelection={clearSelection}
                onRemoveSelected={handleRemoveSelected}
                videoName={videoMetadata?.file.name}
              />
            </section>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-auto py-6 text-center text-sm text-gray-500">
        <p>
          All processing happens in your browser. Your videos are never uploaded.
        </p>
      </footer>
    </div>
  );
}
