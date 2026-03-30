import React from 'react';
import { Mic, Square, Pause, Play } from 'lucide-react';

interface Props {
  isRecording: boolean;
  isPaused: boolean;
  onStart: () => void;
  onStop: () => void;
  onPause: () => void;
  onResume: () => void;
  /** When true, main button clears prior session and starts fresh */
  hasPriorSession?: boolean;
}

export const TranscriptionControls = ({
  isRecording,
  isPaused,
  onStart,
  onStop,
  onPause,
  onResume,
  hasPriorSession = false,
}: Props) => {
  if (!isRecording) {
    return (
      <button
        onClick={onStart}
        className="w-full max-w-md mx-auto bg-gradient-to-r from-blue-600 to-blue-700 text-white px-8 py-6 rounded-xl font-semibold text-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 flex flex-col items-center justify-center gap-1"
      >
        <span className="flex items-center justify-center gap-3">
          <Mic className="w-8 h-8" />
          {hasPriorSession ? 'Start new consultation' : 'Start consultation'}
        </span>
        {hasPriorSession && (
          <span className="text-sm font-normal opacity-90">Clears current transcript and note</span>
        )}
      </button>
    );
  }

  return (
    <div className="flex items-center justify-center gap-4">
      <button
        onClick={onStop}
        className="bg-red-600 text-white px-6 py-4 rounded-lg font-semibold flex items-center gap-2 hover:bg-red-700 transition-colors"
      >
        <Square className="w-5 h-5" />
        Stop
      </button>
      <button
        onClick={isPaused ? onResume : onPause}
        className="bg-gray-600 text-white px-6 py-4 rounded-lg font-semibold flex items-center gap-2 hover:bg-gray-700 transition-colors"
      >
        {isPaused ? <Play className="w-5 h-5" /> : <Pause className="w-5 h-5" />}
        {isPaused ? 'Resume' : 'Pause'}
      </button>
    </div>
  );
};
