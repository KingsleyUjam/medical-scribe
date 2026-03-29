// Rev AI API key storage - for real-time transcription with speaker diarization

export const getRevAIKey = (): string | null => {
  return localStorage.getItem('revai_api_key');
};

export const setRevAIKey = (key: string): void => {
  localStorage.setItem('revai_api_key', key);
};

export const removeRevAIKey = (): void => {
  localStorage.removeItem('revai_api_key');
};

// Get transcription provider preference
export const getTranscriptionProvider = (): 'browser' | 'revai' => {
  return (localStorage.getItem('transcription_provider') as 'browser' | 'revai') || 'browser';
};

export const setTranscriptionProvider = (provider: 'browser' | 'revai'): void => {
  localStorage.setItem('transcription_provider', provider);
};

// Rev AI WebSocket URL builder
export const buildRevAIWebSocketURL = (accessToken: string): string => {
  const params = new URLSearchParams({
    access_token: accessToken,
    content_type: 'audio/x-raw;layout=interleaved;rate=16000;format=S16LE;channels=1',
    transcriber: 'machine',
    enable_speaker_switch: 'true',
  });
  return `wss://api.rev.ai/speechtotext/v1/stream?${params.toString()}`;
};

// Verify Rev AI API key
export const verifyRevAIKey = async (apiKey: string): Promise<boolean> => {
  try {
    const response = await fetch('https://api.rev.ai/speechtotext/v1/account', {
      headers: { 'Authorization': `Bearer ${apiKey}` }
    });
    return response.ok;
  } catch {
    return false;
  }
};
