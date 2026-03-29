"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import type { IncidentRecord, ResponseAction } from "@aegiphora/shared";
import { sampleDashboardSnapshot } from "@aegiphora/shared";
import { fetchIncident, runResponseAction } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { LivePlatformShell } from "@/components/layout/live-platform-shell";
import { SectionHeader } from "@/components/sections/section-header";
import { StorylineGraph } from "@/components/sections/storyline-graph";
import { formatDate, severityClass } from "@/lib/utils";

export default function IncidentDetailPage() {
  const params = useParams<{ incidentId: string }>();
  const incidentId = params.incidentId;
  const [incident, setIncident] = useState<IncidentRecord>(sampleDashboardSnapshot.incidents[0]);
  const [lastAction, setLastAction] = useState<string>("");

  useEffect(() => {
    if (incidentId) {
      fetchIncident(incidentId).then(setIncident);
    }
  }, [incidentId]);

  const handleAction = async (action: ResponseAction) => {
    const result = await runResponseAction(incident.id, action);
    setLastAction(`${result.action} ${result.status}`);
  };

  return (
    <LivePlatformShell>
      {() => (
        <div className="space-y-6">
          <SectionHeader eyebrow="Incident Detail" title={incident.title} description={incident.description} />

          <div className="grid gap-6 xl:grid-cols-[1.3fr,1fr]">
            <Card>
              <div className="flex flex-wrap items-center gap-3">
                <Badge className={severityClass(incident.severity)}>{incident.severity}</Badge>
                <Badge className="bg-white/5 text-slate-200 ring-1 ring-white/10">{incident.status}</Badge>
                <span className="text-sm text-slate-400">Created {formatDate(incident.createdAt)}</span>
              </div>
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-white/5 bg-white/5 p-4">
                  <p className="text-sm text-slate-400">Affected Asset</p>
                  <p className="mt-2 text-xl font-medium text-white">{incident.asset}</p>
                </div>
                <div className="rounded-2xl border border-white/5 bg-white/5 p-4">
                  <p className="text-sm text-slate-400">Risk Score</p>
                  <p className="mt-2 text-xl font-medium text-white">{incident.riskScore}</p>
                </div>
              </div>

              <div className="mt-6">
                <p className="text-lg font-medium text-white">Timeline</p>
                <div className="mt-4 space-y-4">
                  {incident.timeline.map((item) => (
                    <div key={`${item.at}-${item.event}`} className="rounded-2xl border border-white/5 bg-white/5 p-4">
                      <div className="flex items-center justify-between gap-4">
                        <p className="font-medium text-white">{item.event}</p>
                        <span className="text-xs uppercase tracking-[0.24em] text-slate-500">{formatDate(item.at)}</span>
                      </div>
                      <p className="mt-2 text-sm text-slate-300">{item.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            </Card>

            <Card>
              <p className="text-lg font-medium text-white">Response Actions</p>
              <div className="mt-5 space-y-3">
                {incident.recommendedActions.map((action) => (
                  <Button key={action} variant="secondary" className="w-full justify-start" onClick={() => handleAction(action)}>
                    {action}
                  </Button>
                ))}
              </div>
              <div className="mt-6 rounded-2xl border border-accent/20 bg-accent/10 p-4">
                <p className="text-xs uppercase tracking-[0.3em] text-accent">Latest Action</p>
                <p className="mt-2 text-sm text-slate-200">{lastAction || "No response action has been triggered yet."}</p>
              </div>
            </Card>
          </div>

          <StorylineGraph incident={incident} />
        </div>
      )}
    </LivePlatformShell>
  );
}
