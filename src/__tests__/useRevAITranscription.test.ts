// Integration tests for Rev AI Transcription Hook
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useRevAITranscription } from '../hooks/useRevAITranscription';
import { createMockWebSocket, MockWebSocket } from './mocks/mockWebSocket';
import { setupMediaMocks } from './mocks/mockMediaDevices';

describe('useRevAITranscription Hook', () => {
  let mockWS: { MockWSClass: any; getInstance: () => MockWebSocket | null };
  let mediaMocks: ReturnType<typeof setupMediaMocks>;

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ shouldAdvanceTime: true });
    mockWS = createMockWebSocket();
    (global as any).WebSocket = mockWS.MockWSClass;
    mediaMocks = setupMediaMocks();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  it('should initialize with default state', () => {
    const { result } = renderHook(() => useRevAITranscription());
    expect(result.current.segments).toEqual([]);
    expect(result.current.isRecording).toBe(false);
    expect(result.current.isPaused).toBe(false);
    expect(result.current.error).toBe('');
  });

  it('should show error when API key is not configured', async () => {
    const { result } = renderHook(() => useRevAITranscription());
    await act(async () => {
      await result.current.startRecording();
    });
    expect(result.current.error).toBe('Rev AI API key not configured. Please add it in Settings.');
    expect(result.current.isRecording).toBe(false);
  });

  it('should start recording when API key is set', async () => {
    localStorage.setItem('revai_api_key', 'test_key');
    const { result } = renderHook(() => useRevAITranscription());
    
    await act(async () => {
      await result.current.startRecording();
      await vi.advanceTimersByTimeAsync(50);
    });

    expect(navigator.mediaDevices.getUserMedia).toHaveBeenCalled();
    expect(result.current.isRecording).toBe(true);
  });

  it('should connect to Rev AI WebSocket with correct URL', async () => {
    localStorage.setItem('revai_api_key', 'my_api_key');
    const { result } = renderHook(() => useRevAITranscription());
    
    await act(async () => {
      await result.current.startRecording();
      await vi.advanceTimersByTimeAsync(50);
    });

    expect(mockWS.MockWSClass).toHaveBeenCalled();
    const url = mockWS.MockWSClass.mock.calls[0][0];
    expect(url).toContain('wss://api.rev.ai');
    expect(url).toContain('enable_speaker_switch=true');
  });
});
