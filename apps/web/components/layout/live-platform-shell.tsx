"use client";

import { useRealtimeSnapshot } from "@/lib/realtime";
import { PlatformShell } from "./platform-shell";

export function LivePlatformShell({ children }: { children: (state: ReturnType<typeof useRealtimeSnapshot>) => React.ReactNode }) {
  const realtime = useRealtimeSnapshot();
  const criticalCount = realtime.snapshot.alerts.filter((alert) => alert.severity === "critical").length;
  return (
    <PlatformShell connected={realtime.connected} alertCount={realtime.snapshot.alerts.length} criticalCount={criticalCount}>
      {children(realtime)}
    </PlatformShell>
  );
}
