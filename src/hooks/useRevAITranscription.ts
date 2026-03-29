import { useState, useRef, useCallback } from 'react';
import { TranscriptSegment } from '../types';
import { getRevAIKey, buildRevAIWebSocketURL } from '../utils/revaiDirect';

export const useRevAITranscription = () => {
  const [segments, setSegments] = useState<TranscriptSegment[]>([]);
  const [interimText, setInterimText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [audioLevel, setAudioLevel] = useState(0);
  const [error, setError] = useState('');

  const wsRef = useRef<WebSocket | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const speakerMapRef = useRef<Record<number, string>>({});
  const speakerCountRef = useRef(0);

  const getSpeakerLabel = (speakerId: number): string => {
    if (!speakerMapRef.current[speakerId]) {
      speakerCountRef.current++;
      speakerMapRef.current[speakerId] = speakerCountRef.current === 1 ? 'Doctor' : 
        speakerCountRef.current === 2 ? 'Patient' : `Speaker ${speakerCountRef.current}`;
    }
    return speakerMapRef.current[speakerId];
  };

  const floatTo16BitPCM = (float32Array: Float32Array): ArrayBuffer => {
    const buffer = new ArrayBuffer(float32Array.length * 2);
    const view = new DataView(buffer);
    for (let i = 0; i < float32Array.length; i++) {
      const s = Math.max(-1, Math.min(1, float32Array[i]));
      view.setInt16(i * 2, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
    }
    return buffer;
  };

  const startRecording = useCallback(async () => {
    const apiKey = getRevAIKey();
    if (!apiKey) {
      setError('Rev AI API key not configured. Please add it in Settings.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: { sampleRate: 16000, channelCount: 1, echoCancellation: true }
      });
      mediaStreamRef.current = stream;

      const audioContext = new AudioContext({ sampleRate: 16000 });
      audioContextRef.current = audioContext;

      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      source.connect(analyser);
      analyserRef.current = analyser;

      const wsUrl = buildRevAIWebSocketURL(apiKey);
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        console.log('Rev AI WebSocket connected');
        setError('');
        
        const processor = audioContext.createScriptProcessor(4096, 1, 1);
        processor.onaudioprocess = (e) => {
          if (ws.readyState === WebSocket.OPEN && !isPaused) {
            const inputData = e.inputBuffer.getChannelData(0);
            const pcmData = floatTo16BitPCM(inputData);
            ws.send(pcmData);
          }
        };
        source.connect(processor);
        processor.connect(audioContext.destination);
        processorRef.current = processor;
      };

      ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        if (data.type === 'final' && data.elements) {
          const text = data.elements
            .filter((el: any) => el.type === 'text')
            .map((el: any) => el.value)
            .join(' ');
          
          if (text.trim()) {
            const speaker = getSpeakerLabel(data.speaker_id || 1000);
            setSegments(prev => [...prev, {
              speaker,
              text: text.trim(),
              timestamp: new Date().toISOString()
            }]);
          }
          setInterimText('');
        } else if (data.type === 'partial' && data.elements) {
          const text = data.elements
            .filter((el: any) => el.type === 'text')
            .map((el: any) => el.value)
            .join(' ');
          setInterimText(text);
        }
      };

      ws.onerror = () => setError('WebSocket connection error');
      ws.onclose = () => console.log('Rev AI WebSocket closed');

      setIsRecording(true);
      setIsPaused(false);
      setElapsedTime(0);
      speakerMapRef.current = {};
      speakerCountRef.current = 0;

      timerRef.current = setInterval(() => setElapsedTime(prev => prev + 1), 1000);

      const updateLevel = () => {
        if (analyserRef.current && isRecording) {
          const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
          analyserRef.current.getByteFrequencyData(dataArray);
          setAudioLevel(Math.round(dataArray.reduce((a, b) => a + b) / dataArray.length));
          requestAnimationFrame(updateLevel);
        }
      };
      updateLevel();

    } catch (err: any) {
      setError(err.message || 'Failed to start recording');
    }
  }, [isPaused, isRecording]);

  const stopRecording = useCallback(() => {
    if (wsRef.current) { wsRef.current.close(); wsRef.current = null; }
    if (processorRef.current) { processorRef.current.disconnect(); processorRef.current = null; }
    if (audioContextRef.current) { audioContextRef.current.close(); audioContextRef.current = null; }
    if (mediaStreamRef.current) { mediaStreamRef.current.getTracks().forEach(t => t.stop()); }
    if (timerRef.current) clearInterval(timerRef.current);
    setIsRecording(false);
    setAudioLevel(0);
    setInterimText('');
  }, []);

  const pauseRecording = useCallback(() => setIsPaused(true), []);
  const resumeRecording = useCallback(() => setIsPaused(false), []);
  const clearSession = useCallback(() => {
    setSegments([]);
    setInterimText('');
    setElapsedTime(0);
    setError('');
  }, []);

  return { segments, interimText, isRecording, isPaused, elapsedTime, audioLevel, error,
    startRecording, stopRecording, pauseRecording, resumeRecording, setSegments, clearSession };
};
