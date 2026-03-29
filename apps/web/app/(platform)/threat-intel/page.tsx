"use client";

import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { LivePlatformShell } from "@/components/layout/live-platform-shell";
import { SectionHeader } from "@/components/sections/section-header";

export default function ThreatIntelPage() {
  return (
    <LivePlatformShell>
      {({ snapshot }) => (
        <div className="space-y-6">
          <SectionHeader
            eyebrow="Threat Intelligence"
            title="IOC Lookup and Campaign Insights"
            description="Review malicious indicators, malware associations, and active campaigns affecting the environment."
          />
          <Card>
            <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-lg font-medium text-white">Intelligence Feed</p>
                <p className="text-sm text-slate-400">Threat data enriched with campaign and malware context.</p>
              </div>
              <div className="w-full md:w-80">
                <Input placeholder="Lookup IP, domain, or hash..." />
              </div>
            </div>
            <div className="grid gap-4 lg:grid-cols-3">
              {snapshot.threatIntel.map((item) => (
                <div key={item.id} className="rounded-2xl border border-white/5 bg-white/5 p-5">
                  <p className="font-medium text-white">{item.indicator}</p>
                  <p className="mt-1 text-sm text-slate-400">{item.type.toUpperCase()} · {item.verdict}</p>
                  <div className="mt-4 space-y-2 text-sm text-slate-300">
                    <p>Malware: {item.malwareFamily}</p>
                    <p>Campaign: {item.campaign}</p>
                    <p>Confidence: {item.confidence}%</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}
    </LivePlatformShell>
  );
}

