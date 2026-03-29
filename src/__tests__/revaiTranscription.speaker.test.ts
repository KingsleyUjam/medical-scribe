// Speaker Diarization Tests for Rev AI Transcription
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useRevAITranscription } from '../hooks/useRevAITranscription';
import { createMockWebSocket, MockWebSocket } from './mocks/mockWebSocket';
import { setupMediaMocks } from './mocks/mockMediaDevices';

describe('Rev AI Speaker Diarization', () => {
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

  it('should label first speaker as Doctor', async () => {
    const { result } = renderHook(() => useRevAITranscription());
    
    await act(async () => {
      await result.current.startRecording();
      await vi.advanceTimersByTimeAsync(50);
    });

    const ws = mockWS.getInstance();
    await act(async () => {
      ws?.simulateMessage({
        type: 'final',
        speaker_id: 1,
        elements: [{ type: 'text', value: 'Hello patient' }]
      });
    });

    expect(result.current.segments).toHaveLength(1);
    expect(result.current.segments[0].speaker).toBe('Doctor');
    expect(result.current.segments[0].text).toBe('Hello patient');
  });

  it('should label second speaker as Patient', async () => {
    const { result } = renderHook(() => useRevAITranscription());
    
    await act(async () => {
      await result.current.startRecording();
      await vi.advanceTimersByTimeAsync(50);
    });

    const ws = mockWS.getInstance();
    await act(async () => {
      ws?.simulateMessage({
        type: 'final', speaker_id: 1,
        elements: [{ type: 'text', value: 'Hello' }]
      });
      ws?.simulateMessage({
        type: 'final', speaker_id: 2,
        elements: [{ type: 'text', value: 'Hi doctor' }]
      });
    });

    expect(result.current.segments).toHaveLength(2);
    expect(result.current.segments[0].speaker).toBe('Doctor');
    expect(result.current.segments[1].speaker).toBe('Patient');
  });

  it('should label additional speakers as Speaker N', async () => {
    const { result } = renderHook(() => useRevAITranscription());
    
    await act(async () => {
      await result.current.startRecording();
      await vi.advanceTimersByTimeAsync(50);
    });

    const ws = mockWS.getInstance();
    await act(async () => {
      ws?.simulateMessage({ type: 'final', speaker_id: 1, elements: [{ type: 'text', value: 'A' }] });
      ws?.simulateMessage({ type: 'final', speaker_id: 2, elements: [{ type: 'text', value: 'B' }] });
      ws?.simulateMessage({ type: 'final', speaker_id: 3, elements: [{ type: 'text', value: 'C' }] });
    });

    expect(result.current.segments[2].speaker).toBe('Speaker 3');
  });

  it('should maintain consistent speaker labels across messages', async () => {
    const { result } = renderHook(() => useRevAITranscription());
    
    await act(async () => {
      await result.current.startRecording();
      await vi.advanceTimersByTimeAsync(50);
    });

    const ws = mockWS.getInstance();
    await act(async () => {
      ws?.simulateMessage({ type: 'final', speaker_id: 1, elements: [{ type: 'text', value: 'First' }] });
      ws?.simulateMessage({ type: 'final', speaker_id: 2, elements: [{ type: 'text', value: 'Second' }] });
      ws?.simulateMessage({ type: 'final', speaker_id: 1, elements: [{ type: 'text', value: 'Third' }] });
    });

    expect(result.current.segments[0].speaker).toBe('Doctor');
    expect(result.current.segments[1].speaker).toBe('Patient');
    expect(result.current.segments[2].speaker).toBe('Doctor');
  });
});
