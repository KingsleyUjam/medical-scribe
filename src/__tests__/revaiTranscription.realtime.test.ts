// Real-time Transcription Tests for Rev AI
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useRevAITranscription } from '../hooks/useRevAITranscription';
import { createMockWebSocket, MockWebSocket } from './mocks/mockWebSocket';
import { setupMediaMocks } from './mocks/mockMediaDevices';

describe('Rev AI Real-time Transcription', () => {
  let mockWS: { MockWSClass: any; getInstance: () => MockWebSocket | null };

  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('revai_api_key', 'test_key');
    vi.useFakeTimers({ shouldAdvanceTime: true });
    mockWS = createMockWebSocket();
    (global as any).WebSocket = mockWS.MockWSClass;
    setupMediaMocks();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  it('should handle partial transcription results', async () => {
    const { result } = renderHook(() => useRevAITranscription());
    
    await act(async () => {
      await result.current.startRecording();
      await vi.advanceTimersByTimeAsync(50);
    });

    const ws = mockWS.getInstance();
    await act(async () => {
      ws?.simulateMessage({
        type: 'partial',
        elements: [{ type: 'text', value: 'Hello' }]
      });
    });

    expect(result.current.interimText).toBe('Hello');
    expect(result.current.segments).toHaveLength(0);
  });

  it('should convert partial to final transcription', async () => {
    const { result } = renderHook(() => useRevAITranscription());
    
    await act(async () => {
      await result.current.startRecording();
      await vi.advanceTimersByTimeAsync(50);
    });

    const ws = mockWS.getInstance();
    await act(async () => {
      ws?.simulateMessage({ type: 'partial', elements: [{ type: 'text', value: 'Hel' }] });
    });
    expect(result.current.interimText).toBe('Hel');

    await act(async () => {
      ws?.simulateMessage({
        type: 'final', speaker_id: 1,
        elements: [{ type: 'text', value: 'Hello world' }]
      });
    });

    expect(result.current.interimText).toBe('');
    expect(result.current.segments).toHaveLength(1);
    expect(result.current.segments[0].text).toBe('Hello world');
  });

  it('should handle multiple text elements in a message', async () => {
    const { result } = renderHook(() => useRevAITranscription());
    
    await act(async () => {
      await result.current.startRecording();
      await vi.advanceTimersByTimeAsync(50);
    });

    const ws = mockWS.getInstance();
    await act(async () => {
      ws?.simulateMessage({
        type: 'final', speaker_id: 1,
        elements: [
          { type: 'text', value: 'Hello' },
          { type: 'punct', value: ',' },
          { type: 'text', value: 'world' }
        ]
      });
    });

    expect(result.current.segments[0].text).toBe('Hello world');
  });

  it('should ignore empty transcriptions', async () => {
    const { result } = renderHook(() => useRevAITranscription());
    
    await act(async () => {
      await result.current.startRecording();
      await vi.advanceTimersByTimeAsync(50);
    });

    const ws = mockWS.getInstance();
    await act(async () => {
      ws?.simulateMessage({ type: 'final', speaker_id: 1, elements: [] });
      ws?.simulateMessage({ type: 'final', speaker_id: 1, elements: [{ type: 'text', value: '   ' }] });
    });

    expect(result.current.segments).toHaveLength(0);
  });

  it('should stop recording and cleanup resources', async () => {
    const { result } = renderHook(() => useRevAITranscription());
    
    await act(async () => {
      await result.current.startRecording();
      await vi.advanceTimersByTimeAsync(50);
    });

    expect(result.current.isRecording).toBe(true);

    await act(async () => {
      result.current.stopRecording();
    });

    expect(result.current.isRecording).toBe(false);
  });

  it('should clear session data', async () => {
    const { result } = renderHook(() => useRevAITranscription());
    
    await act(async () => {
      await result.current.startRecording();
      await vi.advanceTimersByTimeAsync(50);
    });

    const ws = mockWS.getInstance();
    await act(async () => {
      ws?.simulateMessage({ type: 'final', speaker_id: 1, elements: [{ type: 'text', value: 'Test' }] });
    });

    expect(result.current.segments).toHaveLength(1);

    await act(async () => {
      result.current.clearSession();
    });

    expect(result.current.segments).toHaveLength(0);
    expect(result.current.interimText).toBe('');
  });
});
