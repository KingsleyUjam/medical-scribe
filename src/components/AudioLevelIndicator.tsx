import React from 'react';
import { Activity } from 'lucide-react';

interface Props {
  level: number;
  isRecording: boolean;
}

export const AudioLevelIndicator = ({ level, isRecording }: Props) => {
  if (!isRecording) return null;

  const isActive = level > 10;

  return (
    <div className="flex items-center gap-2">
      <Activity 
        className={`w-5 h-5 ${isActive ? 'text-green-500 animate-pulse' : 'text-gray-400'}`}
      />
      <div className="flex gap-1">
        {[...Array(5)].map((_, i) => (
          <div
            key={i}
            className={`w-1 h-4 rounded-full transition-colors ${
              level > (i + 1) * 20 ? 'bg-green-500' : 'bg-gray-200'
            }`}
          />
        ))}
      </div>
    </div>
  );
};
