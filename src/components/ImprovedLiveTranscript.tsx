import React, { useEffect, useRef } from 'react';
import { Speaker } from '../types';
import { TranscriptSegment } from '../types';
import { AlertCircle } from 'lucide-react';

interface Props {
  segments: TranscriptSegment[];
  interimText: string;
  speakers: Speaker[];
  isRecording: boolean;
  isTranscribing: boolean;
}

export const ImprovedLiveTranscript = ({ segments, interimText, speakers, isRecording, isTranscribing }: Props) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [segments, interimText]);

  const getSpeaker = (speakerName: string) => {
    return speakers.find(s => s.id === speakerName || s.label === speakerName) || speakers[0];
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 min-h-[400px] max-h-[500px] flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-800">Live Transcription</h3>
        {isRecording && (
          <div className="flex items-center gap-2">
            {isTranscribing ? (
              <>
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-sm text-green-600 font-medium">Active</span>
              </>
            ) : (
              <>
                <AlertCircle className="w-4 h-4 text-yellow-500" />
                <span className="text-sm text-yellow-600 font-medium">Waiting for speech...</span>
              </>
            )}
          </div>
        )}
      </div>
      
      <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-3">
        {segments.length === 0 && !interimText ? (
          <div className="text-center py-12">
            <p className="text-gray-400 italic">Start recording to see transcription...</p>
            <p className="text-sm text-gray-400 mt-2">Speak clearly and allow microphone access</p>
          </div>
        ) : (
          <>
            {segments.map((segment, idx) => {
              const speaker = getSpeaker(segment.speaker);
              return (
                <div key={`${idx}-${segment.timestamp}`} className="flex gap-3 animate-in fade-in duration-300">
                  <span 
                    className="px-2 py-1 rounded text-xs font-medium text-white flex-shrink-0 h-fit"
                    style={{ backgroundColor: speaker.color }}
                  >
                    {speaker.label}
                  </span>
                  <p className="text-gray-700 flex-1">{segment.text}</p>
                </div>
              );
            })}
            {interimText && (
              <div className="flex gap-3 opacity-60">
                <span 
                  className="px-2 py-1 rounded text-xs font-medium text-white flex-shrink-0 h-fit"
                  style={{ backgroundColor: getSpeaker(segments[segments.length - 1]?.speaker || 'Doctor').color }}
                >
                  ...
                </span>
                <p className="text-gray-500 italic flex-1">{interimText}</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
