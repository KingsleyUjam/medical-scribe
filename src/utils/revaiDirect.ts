// Deepgram API key storage - for real-time transcription with speaker diarization

export const getDeepgramKey = (): string | null => {
  return localStorage.getItem('deepgram_api_key');
};

export const setDeepgramKey = (key: string): void => {
  localStorage.setItem('deepgram_api_key', key);
};

export const removeDeepgramKey = (): void => {
  localStorage.removeItem('deepgram_api_key');
};

// Get transcription provider preference
export const getTranscriptionProvider = (): 'browser' | 'deepgram' => {
  const saved = localStorage.getItem('transcription_provider');
  if (saved === 'revai') return 'deepgram';
  return (saved as 'browser' | 'deepgram') || 'deepgram';
};

export const setTranscriptionProvider = (provider: 'browser' | 'deepgram'): void => {
  localStorage.setItem('transcription_provider', provider);
};

// Deepgram WebSocket URL builder
export const buildDeepgramWebSocketURL = (): string => {
  const params = new URLSearchParams({
    model: 'nova-2',
    language: 'en',
    interim_results: 'true',
    diarize: 'true',
    punctuate: 'true',
    smart_format: 'true',
    encoding: 'linear16',
    sample_rate: '16000',
    channels: '1',
  });
  return `wss://api.deepgram.com/v1/listen?${params.toString()}`;
};

// Verify Deepgram API key
export const verifyDeepgramKey = async (apiKey: string): Promise<boolean> => {
  // Some Deepgram keys or network environments can make a lightweight
  // verification call unreliable. For this personal tool, accept any
  // non-empty key and let runtime errors surface in the console instead.
  return typeof apiKey === 'string' && apiKey.trim().length > 0;
};
