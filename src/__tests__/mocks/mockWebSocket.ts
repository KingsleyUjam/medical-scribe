// Mock WebSocket for testing Rev AI transcription
import { vi } from 'vitest';

export type MockWebSocketHandler = {
  onopen?: () => void;
  onmessage?: (event: { data: string }) => void;
  onerror?: (error: Event) => void;
  onclose?: () => void;
};

export class MockWebSocket {
  static CONNECTING = 0;
  static OPEN = 1;
  static CLOSING = 2;
  static CLOSED = 3;

  readyState = MockWebSocket.CONNECTING;
  url: string;
  handlers: MockWebSocketHandler = {};
  sentMessages: (string | ArrayBuffer)[] = [];

  constructor(url: string) {
    this.url = url;
    // Auto-connect after a tick
    setTimeout(() => this.simulateOpen(), 10);
  }

  set onopen(handler: () => void) { this.handlers.onopen = handler; }
  set onmessage(handler: (e: { data: string }) => void) { this.handlers.onmessage = handler; }
  set onerror(handler: (e: Event) => void) { this.handlers.onerror = handler; }
  set onclose(handler: () => void) { this.handlers.onclose = handler; }

  send(data: string | ArrayBuffer) {
    if (this.readyState === MockWebSocket.OPEN) {
      this.sentMessages.push(data);
    }
  }

  close() {
    this.readyState = MockWebSocket.CLOSED;
    this.handlers.onclose?.();
  }

  simulateOpen() {
    this.readyState = MockWebSocket.OPEN;
    this.handlers.onopen?.();
  }

  simulateMessage(data: object) {
    this.handlers.onmessage?.({ data: JSON.stringify(data) });
  }

  simulateError() {
    this.handlers.onerror?.(new Event('error'));
  }
}

export const createMockWebSocket = () => {
  let instance: MockWebSocket | null = null;
  const MockWSClass = vi.fn((url: string) => {
    instance = new MockWebSocket(url);
    return instance;
  });
  return { MockWSClass, getInstance: () => instance };
};
