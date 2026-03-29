import React, { useEffect, useRef } from 'react';
import { Speaker } from '../types';

interface Props {
  transcript: string;
  speakers: Speaker[];
  isRecording: boolean;
}

export const LiveTranscript = ({ transcript, speakers, isRecording }: Props) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  
  // Auto-scroll to bottom when new text appears
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [transcript]);

  // Split by sentences for better speaker assignment
  const sentences = transcript.match(/[^.!?]+[.!?]+/g) || [transcript];
  const displayText = sentences.filter(s => s.trim());

  return (
    <div className="bg-white rounded-lg shadow-md p-6 min-h-[400px] max-h-[500px] flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-800">Live Transcription</h3>
        {isRecording && (
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
            <span className="text-sm text-gray-600">Listening</span>
          </div>
        )}
      </div>
      
      <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-3">
        {displayText.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-400 italic">Start recording to see transcription appear here...</p>
            <p className="text-sm text-gray-400 mt-2">Make sure to allow microphone access when prompted</p>
          </div>
        ) : (
          displayText.map((sentence, idx) => {
            const speaker = speakers[idx % speakers.length];
            return (
              <div key={idx} className="flex gap-3 animate-in fade-in slide-in-from-bottom-2 duration-300">
                <span 
                  className="px-2 py-1 rounded text-xs font-medium text-white flex-shrink-0 h-fit"
                  style={{ backgroundColor: speaker.color }}
                >
                  {speaker.label}
                </span>
                <p className="text-gray-700 flex-1">{sentence.trim()}</p>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
