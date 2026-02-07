'use client';

import { ProcessingConfig } from '@/types';

interface ProcessingControlsProps {
  config: ProcessingConfig;
  onUpdateConfig: (updates: Partial<ProcessingConfig>) => void;
  disabled?: boolean;
}

export function ProcessingControls({
  config,
  onUpdateConfig,
  disabled,
}: ProcessingControlsProps) {
  return (
    <div className="p-4 bg-gray-50 rounded-lg space-y-4">
      <h3 className="font-medium text-gray-900">Detection Settings</h3>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Threshold */}
        <div className="space-y-2">
          <label className="flex items-center justify-between text-sm">
            <span className="text-gray-700">Change Threshold</span>
            <span className="text-gray-500">{config.threshold}%</span>
          </label>
          <input
            type="range"
            min="5"
            max="50"
            step="1"
            value={config.threshold}
            onChange={(e) => onUpdateConfig({ threshold: Number(e.target.value) })}
            disabled={disabled}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer disabled:opacity-50"
          />
          <p className="text-xs text-gray-500">
            Higher = fewer screenshots (less sensitive)
          </p>
        </div>

        {/* Minimum Scene Duration */}
        <div className="space-y-2">
          <label className="flex items-center justify-between text-sm">
            <span className="text-gray-700">Min Interval</span>
            <span className="text-gray-500">{config.minSceneDuration}s</span>
          </label>
          <input
            type="range"
            min="0.1"
            max="2"
            step="0.1"
            value={config.minSceneDuration}
            onChange={(e) => onUpdateConfig({ minSceneDuration: Number(e.target.value) })}
            disabled={disabled}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer disabled:opacity-50"
          />
          <p className="text-xs text-gray-500">
            Minimum time between captures
          </p>
        </div>

        {/* Sample Rate */}
        <div className="space-y-2">
          <label className="flex items-center justify-between text-sm">
            <span className="text-gray-700">Sample Rate</span>
            <span className="text-gray-500">{config.sampleRate} fps</span>
          </label>
          <input
            type="range"
            min="1"
            max="15"
            step="1"
            value={config.sampleRate}
            onChange={(e) => onUpdateConfig({ sampleRate: Number(e.target.value) })}
            disabled={disabled}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer disabled:opacity-50"
          />
          <p className="text-xs text-gray-500">
            Frames analyzed per second
          </p>
        </div>
      </div>
    </div>
  );
}
