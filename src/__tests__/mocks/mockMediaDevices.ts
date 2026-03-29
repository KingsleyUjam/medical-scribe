// Mock MediaDevices and AudioContext for testing
import { vi } from 'vitest';

export const createMockMediaStream = () => {
  const mockTrack = {
    stop: vi.fn(),
    enabled: true,
    kind: 'audio',
    id: 'mock-track-id'
  };
  
  return {
    getTracks: vi.fn(() => [mockTrack]),
    getAudioTracks: vi.fn(() => [mockTrack]),
    addTrack: vi.fn(),
    removeTrack: vi.fn()
  };
};

export const createMockAudioContext = () => {
  const mockAnalyser = {
    frequencyBinCount: 128,
    getByteFrequencyData: vi.fn((array: Uint8Array) => {
      for (let i = 0; i < array.length; i++) array[i] = Math.random() * 255;
    }),
    connect: vi.fn(),
    disconnect: vi.fn()
  };

  const mockProcessor = {
    onaudioprocess: null as ((e: any) => void) | null,
    connect: vi.fn(),
    disconnect: vi.fn()
  };

  const mockSource = {
    connect: vi.fn()
  };

  return {
    sampleRate: 16000,
    state: 'running',
    createMediaStreamSource: vi.fn(() => mockSource),
    createAnalyser: vi.fn(() => mockAnalyser),
    createScriptProcessor: vi.fn(() => mockProcessor),
    close: vi.fn(),
    destination: {},
    mockAnalyser,
    mockProcessor,
    mockSource
  };
};

export const setupMediaMocks = () => {
  const mockStream = createMockMediaStream();
  const mockAudioContext = createMockAudioContext();

  Object.defineProperty(navigator, 'mediaDevices', {
    value: {
      getUserMedia: vi.fn().mockResolvedValue(mockStream)
    },
    writable: true
  });

  (global as any).AudioContext = vi.fn(() => mockAudioContext);

  return { mockStream, mockAudioContext };
};
