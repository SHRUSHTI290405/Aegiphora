"use client";

import dynamic from "next/dynamic";
import type { GeoHeatPoint } from "@aegiphora/shared";
import { Card } from "@/components/ui/card";

const WorldHeatmapClient = dynamic(() => import("./world-heatmap-client").then((module) => module.WorldHeatmapClient), {
  ssr: false
});

export function WorldHeatmap({
  points,
  title = "Global Threat Heatmap",
  description = "Live geo-located suspicious activity with hover details."
}: {
  points: GeoHeatPoint[];
  title?: string;
  description?: string;
}) {
  return (
    <Card>
      <p className="text-lg font-medium text-white">{title}</p>
      <p className="mb-5 text-sm text-slate-400">{description}</p>
      <div className="h-[520px] overflow-hidden rounded-3xl border border-white/5">
        <WorldHeatmapClient points={points} />
      </div>
    </Card>
  );
}

