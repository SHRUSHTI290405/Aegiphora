"use client";

import { useEffect, useRef, useState } from "react";
import type { DashboardSnapshot } from "@aegiphora/shared";
import { sampleDashboardSnapshot } from "@aegiphora/shared";
import { fetchSnapshot } from "./api";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000";

export function useRealtimeSnapshot() {
  const [snapshot, setSnapshot] = useState<DashboardSnapshot>(sampleDashboardSnapshot);
  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const cancelledRef = useRef(false);

  const handleMessage = (payload: DashboardSnapshot) => {
    if (cancelledRef.current) {
      return;
    }
    setSnapshot(payload);
    setConnected(true);
    setLoading(false);
  };

  useEffect(() => {
    let socket: WebSocket | null = null;
    cancelledRef.current = false;

    fetchSnapshot().then((data) => {
      if (!cancelledRef.current) {
        setSnapshot(data);
        setLoading(false);
      }
    });

    try {
      socket = new WebSocket(`${API_BASE_URL.replace("http", "ws")}/ws/telemetry`);
      socket.onopen = () => setConnected(true);
      socket.onclose = () => setConnected(false);
      socket.onerror = () => setConnected(false);
      socket.onmessage = (event) => {
        const payload = JSON.parse(event.data) as DashboardSnapshot;
        handleMessage(payload);
      };
    } catch {
      setConnected(false);
    }

    return () => {
      cancelledRef.current = true;
      socket?.close();
    };
  }, []);

  return { snapshot, connected, loading };
}
