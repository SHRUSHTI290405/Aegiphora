"use client";

import { LivePlatformShell } from "@/components/layout/live-platform-shell";
import { WorldHeatmap } from "@/components/sections/world-heatmap";
import { SectionHeader } from "@/components/sections/section-header";
import { NetworkMap } from "@/components/sections/network-map";

export default function NetworkPage() {
  return (
    <LivePlatformShell>
      {({ snapshot }) => (
        <div className="space-y-6">
          <SectionHeader
            eyebrow="Network Intelligence"
            title="Interactive Communication Map"
            description="Visualize anomalous traffic paths, east-west movement, and a live global heatmap of suspicious activity."
          />
          <div className="grid gap-6">
            <WorldHeatmap
              points={snapshot.network.geoHeatPoints}
              title="Global Activity Heatmap"
              description="Hover over active locations to inspect suspicious login and network tracking details."
            />
            <NetworkMap network={snapshot.network} />
          </div>
        </div>
      )}
    </LivePlatformShell>
  );
}
