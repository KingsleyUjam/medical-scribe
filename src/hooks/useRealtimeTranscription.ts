import { useState, useRef, useCallback } from 'react';
import { TranscriptSegment } from '../types';

const SILENCE_TIMEOUT_MS = 10 * 60 * 1000; // 10 minutes in milliseconds
const SILENCE_CHECK_INTERVAL_MS = 10 * 1000; // Check every 10 seconds

export const useRealtimeTranscription = () => {
  const [segments, setSegments] = useState<TranscriptSegment[]>([]);
  const [interimText, setInterimText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [audioLevel, setAudioLevel] = useState(0);
  const [error, setError] = useState('');

  const recognitionRef = useRef<any>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const lastSpeakerRef = useRef<string>('Doctor');
  const silenceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const shouldBeRecordingRef = useRef(false);
  const lastSpeechTimeRef = useRef<number>(Date.now());
  const silenceCheckIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      // Audio level monitoring
      const audioContext = new AudioContext();
      const analyser = audioContext.createAnalyser();
      const source = audioContext.createMediaStreamSource(stream);
      source.connect(analyser);
      audioContextRef.current = audioContext;
      analyserRef.current = analyser;

      // Web Speech API
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-GB';
      recognition.maxAlternatives = 1;

      recognition.onresult = (event: any) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            // Update last speech time when we get final speech results
            lastSpeechTimeRef.current = Date.now();
            
            // Alternate speakers for simplicity in live view
            const currentSpeaker = lastSpeakerRef.current === 'Doctor' ? 'Patient' : 'Doctor';
            lastSpeakerRef.current = currentSpeaker;
            
            setSegments(prev => [...prev, {
              speaker: currentSpeaker,
              text: transcript,
              timestamp: new Date().toISOString()
            }]);
            setInterimText('');
          } else {
            interim += transcript;
          }
        }
        setInterimText(interim);
      };


      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        if (event.error === 'network') {
          // Network error - show temporary message and restart
          setError('Network issue - reconnecting...');
          setTimeout(() => {
            setError(''); // Clear error after showing briefly
            if (shouldBeRecordingRef.current && recognitionRef.current) {
              try {
                recognition.start();
              } catch (e) {
                console.error('Failed to restart after network error:', e);
              }
            }
          }, 1500);
        } else if (event.error === 'no-speech') {
          // No speech detected - this is normal, just restart
          setError('');
        } else if (event.error !== 'aborted') {
          setError(event.error);
        }
      };


      recognition.onend = () => {
        // Automatically restart if still supposed to be recording
        if (shouldBeRecordingRef.current && recognitionRef.current) {
          try {
            recognition.start();
          } catch (e) {
            console.error('Failed to restart recognition:', e);
          }
        }
      };

      shouldBeRecordingRef.current = true;
      lastSpeechTimeRef.current = Date.now(); // Initialize last speech time

      recognition.start();
      recognitionRef.current = recognition;
      setIsRecording(true);
      setIsPaused(false);
      setError('');
      setElapsedTime(0);

      timerRef.current = setInterval(() => {
        setElapsedTime(prev => prev + 1);
      }, 1000);

      // Silence detection - check every 10 seconds if 10 minutes have passed without speech
      silenceCheckIntervalRef.current = setInterval(() => {
        const silenceDuration = Date.now() - lastSpeechTimeRef.current;
        if (silenceDuration >= SILENCE_TIMEOUT_MS) {
          console.log('Auto-stopping: 10 minutes of silence detected');
          setError('Recording stopped automatically after 10 minutes of silence');
          stopRecording();
        }
      }, SILENCE_CHECK_INTERVAL_MS);

      // Audio level monitoring
      const updateLevel = () => {
        if (analyserRef.current) {
          const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
          analyserRef.current.getByteFrequencyData(dataArray);
          const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
          setAudioLevel(Math.round(average));
        }
        if (isRecording) requestAnimationFrame(updateLevel);
      };
      updateLevel();

    } catch (err: any) {
      setError(err.message);
    }
  }, [isRecording]);


  const stopRecording = useCallback(() => {
    shouldBeRecordingRef.current = false;
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    if (timerRef.current) clearInterval(timerRef.current);
    if (silenceCheckIntervalRef.current) clearInterval(silenceCheckIntervalRef.current);
    if (audioContextRef.current) audioContextRef.current.close();
    setIsRecording(false);
    setAudioLevel(0);
    setInterimText('');
  }, []);

  const pauseRecording = useCallback(() => {
    shouldBeRecordingRef.current = false;
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsPaused(true);
      if (timerRef.current) clearInterval(timerRef.current);
      if (silenceCheckIntervalRef.current) clearInterval(silenceCheckIntervalRef.current);
    }
  }, []);

  const resumeRecording = useCallback(() => {
    shouldBeRecordingRef.current = true;
    lastSpeechTimeRef.current = Date.now(); // Reset silence timer on resume
    if (recognitionRef.current) {
      recognitionRef.current.start();
      setIsPaused(false);
      timerRef.current = setInterval(() => {
        setElapsedTime(prev => prev + 1);
      }, 1000);
      
      // Restart silence detection
      silenceCheckIntervalRef.current = setInterval(() => {
        const silenceDuration = Date.now() - lastSpeechTimeRef.current;
        if (silenceDuration >= SILENCE_TIMEOUT_MS) {
          console.log('Auto-stopping: 10 minutes of silence detected');
          setError('Recording stopped automatically after 10 minutes of silence');
          stopRecording();
        }
      }, SILENCE_CHECK_INTERVAL_MS);
    }
  }, []);



  const clearSession = useCallback(() => {
    setSegments([]);
    setInterimText('');
    setElapsedTime(0);
    setError('');
    lastSpeakerRef.current = 'Doctor';
  }, []);

  return {
    segments,
    interimText,
    isRecording,
    isPaused,
    elapsedTime,
    audioLevel,
    error,
    startRecording,
    stopRecording,
    pauseRecording,
    resumeRecording,
    setSegments,
    clearSession,
  };
};

