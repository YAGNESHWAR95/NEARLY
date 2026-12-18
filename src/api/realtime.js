const MAX_SEEN_EVENT_IDS = 500;

/**
 * WebSocket client for NEARLY real-time merchant, moderation and offer lifecycle updates.
 * Deduplicates events by eventId and invokes onReconnect so subscribers can re-fetch
 * authoritative state after any socket drop.
 */
export class NearlyRealtimeClient {
  socket = null;
  listeners = new Set();
  reconnectListeners = new Set();
  seenIds = [];
  seenSet = new Set();
  reconnectTimer = null;
  attempts = 0;
  isManuallyClosed = false;
  hasConnectedOnce = false;

  connect(token) {
    const wsConfig = import.meta.env.VITE_WS_URL || '';
    if (!wsConfig || typeof window === 'undefined' || !('WebSocket' in window)) {
      return;
    }

    this.isManuallyClosed = false;
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const baseUrl = wsConfig.startsWith('ws')
      ? wsConfig
      : `${protocol}//${window.location.host}${wsConfig}`;
    const url = token ? `${baseUrl}?token=${encodeURIComponent(token)}` : baseUrl;

    try {
      this.socket = new WebSocket(url);
    } catch {
      this.scheduleReconnect(token);
      return;
    }

    this.socket.onopen = () => {
      const reconnected = this.hasConnectedOnce;
      this.hasConnectedOnce = true;
      this.attempts = 0;
      if (reconnected) {
        this.reconnectListeners.forEach((fn) => fn());
      }
    };

    this.socket.onmessage = (msg) => {
      try {
        const envelope = JSON.parse(String(msg.data));
        if (!envelope?.eventId || this.seenSet.has(envelope.eventId)) {
          return;
        }
        this.recordSeen(envelope.eventId);
        this.listeners.forEach((fn) => fn(envelope));
      } catch {
        // Ignore malformed frames
      }
    };

    this.socket.onclose = () => {
      if (!this.isManuallyClosed) {
        this.scheduleReconnect(token);
      }
    };

    this.socket.onerror = () => {
      this.socket?.close();
    };
  }

  disconnect() {
    this.isManuallyClosed = true;
    if (this.reconnectTimer !== null) {
      window.clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    this.socket?.close();
    this.socket = null;
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  onReconnect(listener) {
    this.reconnectListeners.add(listener);
    return () => {
      this.reconnectListeners.delete(listener);
    };
  }

  recordSeen(eventId) {
    this.seenSet.add(eventId);
    this.seenIds.push(eventId);
    if (this.seenIds.length > MAX_SEEN_EVENT_IDS) {
      const oldest = this.seenIds.shift();
      if (oldest) this.seenSet.delete(oldest);
    }
  }

  scheduleReconnect(token) {
    if (this.reconnectTimer !== null) return;
    const delayMs = Math.min(30_000, 1000 * Math.pow(2, this.attempts));
    this.attempts += 1;
    this.reconnectTimer = window.setTimeout(() => {
      this.reconnectTimer = null;
      this.connect(token);
    }, delayMs);
  }
}

export const realtimeClient = new NearlyRealtimeClient();
