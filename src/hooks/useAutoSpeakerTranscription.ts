import { useState, useRef, useCallback, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { redactNames } from '../utils/redactNames';

export interface TranscriptSegment {
  id: string;
  text: string;
  speaker: string;
  timestamp: number;
}

export const useAutoSpeakerTranscription = () => {
  const [segments, setSegments] = useState<TranscriptSegment[]>([]);
  const [interimText, setInterimText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [audioLevel, setAudioLevel] = useState(0);
  const [error, setError] = useState<string>('');
  const [currentSpeaker, setCurrentSpeaker] = useState<string>('Doctor');

  const recognitionRef = useRef<any>(null);
  const timerRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef<number>(0);
  const lastSpeechTimeRef = useRef<number>(0);
  const currentSpeakerRef = useRef<string>('Doctor');
  const isPausedRef = useRef<boolean>(false);
  const segmentCountRef = useRef<number>(0);

  const monitorAudioLevel = useCallback(() => {
    if (!analyserRef.current) return;
    const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
    analyserRef.current.getByteFrequencyData(dataArray);
    const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
    setAudioLevel(average);
    animationFrameRef.current = requestAnimationFrame(monitorAudioLevel);
  }, []);

  useEffect(() => {
    if (isRecording && !isPaused) {
      timerRef.current = setInterval(() => setElapsedTime(prev => prev + 1), 1000);
      monitorAudioLevel();
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, [isRecording, isPaused, monitorAudioLevel]);

  const startRecording = useCallback(async () => {
    try {
      setError('');
      setSegments([]);
      segmentCountRef.current = 0;
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } 
      });
      streamRef.current = stream;

      const audioContext = new AudioContext();
      audioContextRef.current = audioContext;
      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      analyserRef.current = analyser;

      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (!SpeechRecognition) throw new Error('Speech recognition not supported');

      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            const now = Date.now();
            const timeSinceLastSpeech = now - lastSpeechTimeRef.current;
            
            // Switch speaker after 3 seconds of silence
            if (timeSinceLastSpeech > 3000 && segmentCountRef.current > 0) {
              currentSpeakerRef.current = currentSpeakerRef.current === 'Doctor' ? 'Patient' : 'Doctor';
              setCurrentSpeaker(currentSpeakerRef.current);
            }
            
            const redactedText = redactNames(transcript.trim());
            if (redactedText) {
              setSegments(prev => [...prev, {
                id: `${now}-${Math.random()}`,
                text: redactedText,
                speaker: currentSpeakerRef.current,
                timestamp: now
              }]);
              segmentCountRef.current++;
            }
            lastSpeechTimeRef.current = now;
            setInterimText('');
          } else {
            interim += transcript;
          }
        }
        if (interim) setInterimText(interim);
      };

      recognition.onerror = (event: any) => {
        if (event.error !== 'no-speech' && event.error !== 'aborted') {
          console.error('Recognition error:', event.error);
        }
      };

      recognition.onend = () => {
        if (isRecording && !isPausedRef.current) {
          setTimeout(() => {
            try {
              if (recognitionRef.current) recognition.start();
            } catch (e) {}
          }, 100);
        }
      };

      recognition.start();
      recognitionRef.current = recognition;
      setIsRecording(true);
      setElapsedTime(0);
      currentSpeakerRef.current = 'Doctor';
      setCurrentSpeaker('Doctor');
      lastSpeechTimeRef.current = Date.now();
    } catch (error: any) {
      setError(error.message || 'Failed to start recording');
      throw error;
    }
  }, [isRecording, monitorAudioLevel]);

  const stopRecording = useCallback(async () => {
    isPausedRef.current = true;
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    setIsRecording(false);
    setIsPaused(false);
    setInterimText('');
    setAudioLevel(0);
  }, []);

  const pauseRecording = useCallback(() => {
    if (recognitionRef.current && isRecording) {
      isPausedRef.current = true;
      recognitionRef.current.stop();
      setIsPaused(true);
    }
  }, [isRecording]);

  const resumeRecording = useCallback(() => {
    if (isPaused && isRecording) {
      try {
        isPausedRef.current = false;
        if (recognitionRef.current) {
          recognitionRef.current.start();
        }
        setIsPaused(false);
      } catch (e) {
        console.error('Resume failed:', e);
      }
    }
  }, [isPaused, isRecording]);

  return {
    segments, interimText, isRecording, isPaused, elapsedTime,
    audioLevel, error, startRecording, stopRecording, pauseRecording, 
    resumeRecording, setSegments, currentSpeaker
  };
};
