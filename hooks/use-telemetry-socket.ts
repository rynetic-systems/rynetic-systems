"use client";

import { useEffect, useState } from "react";

export interface TelemetryData {
  connected: boolean;
  mode: "websocket" | "standby";
  uptime: string;
  latencyMs: number;
  activeNodes: number;
  timestamp: string | null;
}

const DEFAULT_TELEMETRY: TelemetryData = {
  connected: false,
  mode: "standby",
  uptime: "99.99%",
  latencyMs: 14,
  activeNodes: 12,
  timestamp: null,
};

export function useTelemetrySocket() {
  const [telemetry, setTelemetry] = useState<TelemetryData>(DEFAULT_TELEMETRY);

  useEffect(() => {
    let ws: WebSocket | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let fallbackTimer: ReturnType<typeof setInterval> | null = null;
    let disposed = false;

    const configuredUrl = process.env.NEXT_PUBLIC_WS_URL;
    const isLocalhost =
      typeof window !== "undefined" &&
      (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1");
    const wsUrl = configuredUrl || (isLocalhost ? "ws://localhost:8080" : null);

    const startFallback = () => {
      if (fallbackTimer || disposed) return;
      setTelemetry((prev) => ({
        ...prev,
        connected: false,
        mode: "standby",
        timestamp: new Date().toLocaleTimeString(),
      }));
      fallbackTimer = setInterval(() => {
        setTelemetry((prev) => ({
          ...prev,
          latencyMs: 12 + Math.floor(Math.random() * 7),
          timestamp: new Date().toLocaleTimeString(),
        }));
      }, 2000);
    };

    const connect = () => {
      if (!wsUrl || disposed) {
        startFallback();
        return;
      }

      try {
        ws = new WebSocket(wsUrl);

        ws.onopen = () => {
          if (fallbackTimer) {
            clearInterval(fallbackTimer);
            fallbackTimer = null;
          }
          setTelemetry((prev) => ({
            ...prev,
            connected: true,
            mode: "websocket",
            timestamp: new Date().toLocaleTimeString(),
          }));
        };

        ws.onmessage = (event) => {
          try {
            const payload = JSON.parse(event.data);
            setTelemetry((prev) => ({
              connected: true,
              mode: "websocket",
              uptime: typeof payload.uptime === "string" ? payload.uptime : prev.uptime,
              latencyMs: typeof payload.latencyMs === "number" ? payload.latencyMs : prev.latencyMs,
              activeNodes: typeof payload.activeNodes === "number" ? payload.activeNodes : prev.activeNodes,
              timestamp:
                typeof payload.timestamp === "string"
                  ? payload.timestamp
                  : new Date().toLocaleTimeString(),
            }));
          } catch {
            // Ignore malformed non-JSON frames
          }
        };

        ws.onerror = () => {
          startFallback();
        };

        ws.onclose = () => {
          if (disposed) return;
          startFallback();
          reconnectTimer = setTimeout(connect, 5000);
        };
      } catch {
        startFallback();
      }
    };

    connect();

    return () => {
      disposed = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      if (fallbackTimer) clearInterval(fallbackTimer);
      if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) {
        ws.close();
      }
    };
  }, []);

  return telemetry;
}
