import React, { useEffect } from 'react';
import { Speaker } from '../types';

interface Props {
  speakers: Speaker[];
  currentSpeakerId: string;
  onSwitch: (speakerId: string) => void;
  disabled?: boolean;
}

export const SpeakerSwitcher = ({ speakers, currentSpeakerId, onSwitch, disabled }: Props) => {
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (disabled) return;
      
      const key = e.key;
      if (key === '1' && speakers[0]) {
        onSwitch(speakers[0].id);
      } else if (key === '2' && speakers[1]) {
        onSwitch(speakers[1].id);
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [speakers, onSwitch, disabled]);

  return (
    <div className="bg-white rounded-lg shadow-md p-4">
      <div className="text-sm text-gray-600 mb-3 text-center">
        Press <kbd className="px-2 py-1 bg-gray-100 border rounded">1</kbd> or <kbd className="px-2 py-1 bg-gray-100 border rounded">2</kbd> to switch speakers
      </div>
      <div className="flex gap-3 justify-center">
        {speakers.map((speaker, index) => (
          <button
            key={speaker.id}
            onClick={() => onSwitch(speaker.id)}
            disabled={disabled}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              currentSpeakerId === speaker.id
                ? 'ring-2 ring-offset-2 scale-105 shadow-lg'
                : 'opacity-60 hover:opacity-100'
            }`}
            style={{
              backgroundColor: speaker.color,
              color: 'white',
              ringColor: speaker.color
            }}
          >
            <div className="flex items-center gap-2">
              <span className="text-xs bg-white/20 px-2 py-1 rounded">{index + 1}</span>
              {speaker.label}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
