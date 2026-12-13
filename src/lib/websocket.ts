/**
 * WebSocket client for real-time data updates
 * Provides singleton connection management with auto-reconnect
 */

export type RealtimeEventType = "logs:new" | "logs:update" | "logs:delete" | "stats:updated";

export interface RealtimeEvent<T = any> {
  type: RealtimeEventType;
  data: T;
  timestamp: number;
}

export interface WebSocketClientOptions {
  url?: string;
  reconnectDelay?: number;
  maxReconnectAttempts?: number;
  heartbeatInterval?: number;
  debug?: boolean;
}

type EventListener<T = any> = (event: RealtimeEvent<T>) => void;
type ConnectionListener = (connected: boolean) => void;

class WebSocketClient {
  private ws: WebSocket | null = null;
  private url: string;
  private reconnectDelay: number;
  private maxReconnectAttempts: number;
  private heartbeatInterval: number;
  private reconnectAttempts: number = 0;
  private debug: boolean;
  private listeners: Map<RealtimeEventType, Set<EventListener>> = new Map();
  private connectionListeners: Set<ConnectionListener> = new Set();
  private isIntentionallyClosed: boolean = false;
  private heartbeatTimeout: NodeJS.Timeout | null = null;

  constructor(options: WebSocketClientOptions = {}) {
    this.url = options.url || this.getWebSocketUrl();
    this.reconnectDelay = options.reconnectDelay || 3000;
    this.maxReconnectAttempts = options.maxReconnectAttempts || 5;
    this.heartbeatInterval = options.heartbeatInterval || 30000;
    this.debug = options.debug || false;
  }

  /**
   * Determine WebSocket URL based on current location
   */
  private getWebSocketUrl(): string {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    return `${protocol}//${window.location.host}/api/ws`;
  }

  /**
   * Connect to WebSocket server
   */
  public connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        resolve();
        return;
      }

      try {
        this.ws = new WebSocket(this.url);

        this.ws.onopen = () => {
          this.log("WebSocket connected");
          this.reconnectAttempts = 0;
          this.isIntentionallyClosed = false;
          this.startHeartbeat();
          this.notifyConnectionListeners(true);
          resolve();
        };

        this.ws.onmessage = (event) => {
          this.handleMessage(event.data);
        };

        this.ws.onerror = (error) => {
          this.log("WebSocket error:", error);
          reject(error);
        };

        this.ws.onclose = () => {
          this.log("WebSocket closed");
          this.stopHeartbeat();
          this.notifyConnectionListeners(false);

          if (!this.isIntentionallyClosed) {
            this.scheduleReconnect();
          }
        };
      } catch (error) {
        this.log("Failed to create WebSocket:", error);
        reject(error);
      }
    });
  }

  /**
   * Disconnect WebSocket
   */
  public disconnect(): void {
    this.isIntentionallyClosed = true;
    this.stopHeartbeat();
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  /**
   * Send message to server
   */
  public send(type: string, data?: any): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      this.log("WebSocket not connected, cannot send");
      return;
    }

    try {
      this.ws.send(JSON.stringify({ type, data, timestamp: Date.now() }));
    } catch (error) {
      this.log("Failed to send message:", error);
    }
  }

  /**
   * Subscribe to event type
   */
  public on<T = any>(
    eventType: RealtimeEventType,
    listener: (event: RealtimeEvent<T>) => void
  ): () => void {
    if (!this.listeners.has(eventType)) {
      this.listeners.set(eventType, new Set());
    }

    this.listeners.get(eventType)!.add(listener as EventListener);

    // Return unsubscribe function
    return () => {
      const set = this.listeners.get(eventType);
      if (set) {
        set.delete(listener as EventListener);
      }
    };
  }

  /**
   * Subscribe to connection state changes
   */
  public onConnectionChange(listener: ConnectionListener): () => void {
    this.connectionListeners.add(listener);
    return () => this.connectionListeners.delete(listener);
  }

  /**
   * Check if connected
   */
  public isConnected(): boolean {
    return this.ws !== null && this.ws.readyState === WebSocket.OPEN;
  }

  /**
   * Handle incoming message
   */
  private handleMessage(data: string): void {
    try {
      const event: any = JSON.parse(data);

      // Handle pong response from heartbeat
      if (event.type === "pong") {
        this.log("Heartbeat pong received");
        return;
      }

      const typedEvent: RealtimeEvent = event;
      this.log("Received event:", typedEvent.type);

      const listeners = this.listeners.get(typedEvent.type);
      if (listeners) {
        listeners.forEach((listener) => listener(typedEvent));
      }
    } catch (error) {
      this.log("Failed to parse message:", error);
    }
  }

  /**
   * Schedule reconnection with exponential backoff
   */
  private scheduleReconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      this.log(
        `Max reconnection attempts (${this.maxReconnectAttempts}) reached, giving up`
      );
      return;
    }

    const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts);
    this.reconnectAttempts++;

    this.log(`Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts})`);

    setTimeout(() => {
      this.connect().catch((error) => {
        this.log("Reconnection failed:", error);
      });
    }, delay);
  }

  /**
   * Start heartbeat to keep connection alive
   */
  private startHeartbeat(): void {
    this.heartbeatTimeout = setInterval(() => {
      this.send("ping");
    }, this.heartbeatInterval);
  }

  /**
   * Stop heartbeat
   */
  private stopHeartbeat(): void {
    if (this.heartbeatTimeout) {
      clearInterval(this.heartbeatTimeout);
      this.heartbeatTimeout = null;
    }
  }

  /**
   * Notify connection listeners
   */
  private notifyConnectionListeners(connected: boolean): void {
    this.connectionListeners.forEach((listener) => listener(connected));
  }

  /**
   * Debug logging
   */
  private log(...args: any[]): void {
    if (this.debug) {
      console.log("[WebSocket]", ...args);
    }
  }
}

// Singleton instance
let instance: WebSocketClient | null = null;

/**
 * Get WebSocket client instance
 */
export function getWebSocketClient(
  options?: WebSocketClientOptions
): WebSocketClient {
  if (!instance) {
    instance = new WebSocketClient(options);
  }
  return instance;
}

/**
 * Reset WebSocket client (for testing)
 */
export function resetWebSocketClient(): void {
  if (instance) {
    instance.disconnect();
    instance = null;
  }
}
