import { useState, useRef, useCallback, useEffect } from 'react';

export interface TranscriptSegment {
  id: string;
  text: string;
  speakerId: string;
  timestamp: number;
}

export const useReliableTranscription = () => {
  const [segments, setSegments] = useState<TranscriptSegment[]>([]);
  const [interimText, setInterimText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [currentSpeakerId, setCurrentSpeakerId] = useState('1');
  const [audioLevel, setAudioLevel] = useState(0);
  const [error, setError] = useState<string>('');
  
  const recognitionRef = useRef<any>(null);
  const startTimeRef = useRef<number>(0);
  const timerRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef<number>(0);
  const restartAttempts = useRef(0);

  const monitorAudioLevel = useCallback(() => {
    if (!analyserRef.current) return;
    
    const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
    analyserRef.current.getByteFrequencyData(dataArray);
    const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
    setAudioLevel(average);
    
    animationFrameRef.current = requestAnimationFrame(monitorAudioLevel);
  }, []);

  useEffect(() => {
    if (isRecording) {
      timerRef.current = setInterval(() => {
        setElapsedTime(prev => prev + 1);
      }, 1000);
      monitorAudioLevel();
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, [isRecording, monitorAudioLevel]);

  const startRecording = useCallback(async () => {
    try {
      setError('');
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: { 
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true 
        } 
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
      
      if (!SpeechRecognition) {
        throw new Error('Speech recognition not supported in this browser');
      }

      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';
      recognition.maxAlternatives = 1;

      recognition.onresult = (event: any) => {
        let interim = '';
        let final = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            final += transcript + ' ';
          } else {
            interim += transcript;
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
          restartAttempts.current = 0;
        } else {
          setInterimText(interim);
        }
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        if (event.error === 'no-speech') {
          // Ignore no-speech errors, they're normal
          return;
        }
        setError(`Recognition error: ${event.error}`);
      };

      recognition.onend = () => {
        if (isRecording && restartAttempts.current < 10) {
          restartAttempts.current++;
          setTimeout(() => {
            try {
              recognition.start();
            } catch (e) {
              console.error('Failed to restart:', e);
            }
          }, 100);
        }
      };

      recognition.start();
      recognitionRef.current = recognition;
      setIsRecording(true);
      startTimeRef.current = Date.now();
      setElapsedTime(0);
    } catch (error: any) {
      setError(error.message || 'Failed to start recording');
      throw error;
    }
  }, [currentSpeakerId, isRecording]);

  const stopRecording = useCallback(() => {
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
    setInterimText('');
    setAudioLevel(0);
    restartAttempts.current = 0;
  }, []);

  const switchSpeaker = useCallback((speakerId: string) => {
    setCurrentSpeakerId(speakerId);
  }, []);

  return {
    segments,
    interimText,
    isRecording,
    elapsedTime,
    currentSpeakerId,
    audioLevel,
    error,
    startRecording,
    stopRecording,
    switchSpeaker,
    setSegments
  };
};
