import { useState, useRef, useCallback, useEffect } from 'react';

export interface TranscriptSegment {
  id: string;
  text: string;
  speakerId: string;
  timestamp: number;
}

export const useImprovedTranscription = () => {
  const [segments, setSegments] = useState<TranscriptSegment[]>([]);
  const [interimText, setInterimText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [currentSpeakerId, setCurrentSpeakerId] = useState('1');
  const [isTranscribing, setIsTranscribing] = useState(false);
  
  const recognitionRef = useRef<any>(null);
  const startTimeRef = useRef<number>(0);
  const pausedTimeRef = useRef<number>(0);
  const timerRef = useRef<any>(null);
  const restartTimeoutRef = useRef<any>(null);
  const lastTranscriptTimeRef = useRef<number>(0);

  useEffect(() => {
    if (isRecording && !isPaused) {
      timerRef.current = setInterval(() => {
        const now = Date.now();
        const elapsed = Math.floor((now - startTimeRef.current - pausedTimeRef.current) / 1000);
        setElapsedTime(elapsed);
        
        // Check if transcription has stalled
        if (lastTranscriptTimeRef.current > 0 && now - lastTranscriptTimeRef.current > 3000) {
          setIsTranscribing(false);
        }
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRecording, isPaused]);

  const startRecording = useCallback(async () => {
    try {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      
      if (!SpeechRecognition) {
        throw new Error('Speech recognition not supported');
      }

      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsTranscribing(true);
        lastTranscriptTimeRef.current = Date.now();
      };

      recognition.onresult = (event: any) => {
        lastTranscriptTimeRef.current = Date.now();
        setIsTranscribing(true);
        
        let interim = '';
        let final = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const text = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            final += text + ' ';
          } else {
            interim += text;
          }
        }

        if (final.trim()) {
          setSegments(prev => [...prev, {
            id: Date.now().toString(),
            text: final.trim(),
            speakerId: currentSpeakerId,
            timestamp: Date.now()
          }]);
          setInterimText('');
        } else {
          setInterimText(interim);
        }
      };

      recognition.onerror = (event: any) => {
        console.error('Recognition error:', event.error);
        setIsTranscribing(false);
      };

      recognition.onend = () => {
        setIsTranscribing(false);
        if (isRecording && !isPaused) {
          restartTimeoutRef.current = setTimeout(() => {
            try {
              recognition.start();
            } catch (e) {
              console.error('Restart failed:', e);
            }
          }, 100);
        }
      };

      recognition.start();
      recognitionRef.current = recognition;
      setIsRecording(true);
      setIsPaused(false);
      startTimeRef.current = Date.now();
      pausedTimeRef.current = 0;
      setElapsedTime(0);
      lastTranscriptTimeRef.current = Date.now();
    } catch (error) {
      throw error;
    }
  }, [isRecording, isPaused, currentSpeakerId]);

  const stopRecording = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    if (restartTimeoutRef.current) {
      clearTimeout(restartTimeoutRef.current);
    }
    setIsRecording(false);
    setIsPaused(false);
    setInterimText('');
    setIsTranscribing(false);
  }, []);

  const switchSpeaker = useCallback((speakerId: string) => {
    setCurrentSpeakerId(speakerId);
  }, []);

  return {
    segments,
    interimText,
    isRecording,
    isPaused,
    elapsedTime,
    currentSpeakerId,
    isTranscribing,
    startRecording,
    stopRecording,
    switchSpeaker,
    setSegments
  };
};
