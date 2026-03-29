import { useState, useRef, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { TranscriptSegment } from '../types';

const SILENCE_TIMEOUT_MS = 10 * 60 * 1000; // 10 minutes in milliseconds
const SILENCE_CHECK_INTERVAL_MS = 10 * 1000; // Check every 10 seconds
const AUDIO_LEVEL_THRESHOLD = 15; // Audio level above this is considered speech

export const useAssemblyAITranscription = () => {
  const [segments, setSegments] = useState<TranscriptSegment[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [audioLevel, setAudioLevel] = useState(0);
  const [error, setError] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const lastSpeechTimeRef = useRef<number>(Date.now());
  const silenceCheckIntervalRef = useRef<NodeJS.Timeout | null>(null);


  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      // Setup audio level monitoring
      const audioContext = new AudioContext();
      const analyser = audioContext.createAnalyser();
      const source = audioContext.createMediaStreamSource(stream);
      source.connect(analyser);
      audioContextRef.current = audioContext;
      analyserRef.current = analyser;

      const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.start();
      setIsRecording(true);
      setIsPaused(false);
      setError('');
      setElapsedTime(0);
      lastSpeechTimeRef.current = Date.now(); // Initialize last speech time

      // Timer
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

      // Audio level monitoring with speech detection
      const updateLevel = () => {
        if (analyserRef.current) {
          const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
          analyserRef.current.getByteFrequencyData(dataArray);
          const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
          const level = Math.round(average);
          setAudioLevel(level);
          
          // Update last speech time if audio level indicates speech
          if (level > AUDIO_LEVEL_THRESHOLD) {
            lastSpeechTimeRef.current = Date.now();
          }
        }
        if (isRecording) requestAnimationFrame(updateLevel);
      };
      updateLevel();
    } catch (err: any) {
      setError(err.message);
    }
  }, []);

  const stopRecording = useCallback(async () => {
    if (mediaRecorderRef.current && isRecording) {
      setIsProcessing(true);
      
      mediaRecorderRef.current.stop();
      if (timerRef.current) clearInterval(timerRef.current);
      if (silenceCheckIntervalRef.current) clearInterval(silenceCheckIntervalRef.current);
      
      mediaRecorderRef.current.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        
        try {
          const formData = new FormData();
          formData.append('audio', audioBlob);

          const { data, error } = await supabase.functions.invoke('transcribe-audio', {
            body: formData,
          });

          if (error) throw error;

          if (data.utterances) {
            const newSegments = data.utterances.map((utt: any) => ({
              speaker: utt.speaker, // Already mapped to Doctor/Patient in edge function
              text: utt.text,
              timestamp: new Date().toISOString(),
            }));
            setSegments(newSegments);
          }

        } catch (err: any) {
          setError(err.message);
        } finally {
          setIsProcessing(false);
        }
      };

      setIsRecording(false);
      setAudioLevel(0);
    }
  }, [isRecording]);

  const pauseRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.pause();
      setIsPaused(true);
      if (timerRef.current) clearInterval(timerRef.current);
      if (silenceCheckIntervalRef.current) clearInterval(silenceCheckIntervalRef.current);
    }
  }, [isRecording]);

  const resumeRecording = useCallback(() => {
    if (mediaRecorderRef.current && isPaused) {
      mediaRecorderRef.current.resume();
      setIsPaused(false);
      lastSpeechTimeRef.current = Date.now(); // Reset silence timer on resume
      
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
  }, [isPaused]);

  const clearSession = useCallback(() => {
    setSegments([]);
    setElapsedTime(0);
    setError('');
    setIsProcessing(false);
    audioChunksRef.current = [];
  }, []);

  return {
    segments,
    isRecording,
    isPaused,
    elapsedTime,
    audioLevel,
    error,
    isProcessing,
    startRecording,
    stopRecording,
    pauseRecording,
    resumeRecording,
    setSegments,
    clearSession,
  };
};
