// Unit tests for Rev AI Direct utilities
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  getRevAIKey,
  setRevAIKey,
  removeRevAIKey,
  getTranscriptionProvider,
  setTranscriptionProvider,
  buildRevAIWebSocketURL,
  verifyRevAIKey
} from '../utils/revaiDirect';

describe('Rev AI Direct Utilities', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  describe('API Key Management', () => {
    it('should return null when no API key is set', () => {
      expect(getRevAIKey()).toBeNull();
    });

    it('should store and retrieve API key', () => {
      const testKey = 'test_rev_ai_key_123';
      setRevAIKey(testKey);
      expect(getRevAIKey()).toBe(testKey);
    });

    it('should remove API key', () => {
      setRevAIKey('test_key');
      removeRevAIKey();
      expect(getRevAIKey()).toBeNull();
    });
  });

  describe('Transcription Provider', () => {
    it('should default to browser provider', () => {
      expect(getTranscriptionProvider()).toBe('browser');
    });

    it('should store and retrieve provider preference', () => {
      setTranscriptionProvider('revai');
      expect(getTranscriptionProvider()).toBe('revai');
    });
  });

  describe('WebSocket URL Builder', () => {
    it('should build correct WebSocket URL with speaker diarization', () => {
      const url = buildRevAIWebSocketURL('test_token');
      expect(url).toContain('wss://api.rev.ai/speechtotext/v1/stream');
      expect(url).toContain('access_token=test_token');
      expect(url).toContain('enable_speaker_switch=true');
      expect(url).toContain('rate=16000');
      expect(url).toContain('format=S16LE');
    });
  });

  describe('API Key Verification', () => {
    it('should return true for valid API key', async () => {
      global.fetch = vi.fn().mockResolvedValue({ ok: true });
      const result = await verifyRevAIKey('valid_key');
      expect(result).toBe(true);
      expect(fetch).toHaveBeenCalledWith(
        'https://api.rev.ai/speechtotext/v1/account',
        { headers: { 'Authorization': 'Bearer valid_key' } }
      );
    });

    it('should return false for invalid API key', async () => {
      global.fetch = vi.fn().mockResolvedValue({ ok: false });
      const result = await verifyRevAIKey('invalid_key');
      expect(result).toBe(false);
    });

    it('should return false on network error', async () => {
      global.fetch = vi.fn().mockRejectedValue(new Error('Network error'));
      const result = await verifyRevAIKey('any_key');
      expect(result).toBe(false);
    });
  });
});
