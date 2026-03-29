"use client";

import { Card } from "@/components/ui/card";
import { SectionHeader } from "@/components/sections/section-header";
import { LivePlatformShell } from "@/components/layout/live-platform-shell";

export default function SlaMonitoringPage() {
  return (
    <LivePlatformShell>
      {({ snapshot }) => (
        <div className="space-y-6">
          <SectionHeader
            eyebrow="Intelligence Agents"
            title="SLA Monitoring Dashboard"
            description="Predict breach windows, escalate before penalties trigger, and link cyber incidents to business continuity and delivery impact."
          />
          <div className="grid gap-6 xl:grid-cols-3">
            <Card>
              <p className="text-sm text-slate-400">At-Risk Services</p>
              <p className="mt-2 text-4xl font-semibold text-white">{snapshot.intelligenceAgents.slaMonitoring.atRiskServices}</p>
            </Card>
            <Card>
              <p className="text-sm text-slate-400">Average Time To Breach</p>
              <p className="mt-2 text-4xl font-semibold text-white">{snapshot.intelligenceAgents.slaMonitoring.averageTimeToBreachHours}h</p>
            </Card>
            <Card>
              <p className="text-sm text-slate-400">Live Escalation</p>
              <p className="mt-2 text-sm leading-7 text-slate-300">Aegiphora can auto-reassign critical tasks and reroute workloads when incidents threaten committed service levels.</p>
            </Card>
          </div>
          <div className="space-y-4">
            {snapshot.intelligenceAgents.slaMonitoring.records.map((record) => (
              <Card key={record.service}>
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div>
                    <p className="text-lg font-medium text-white">{record.service}</p>
                    <p className="mt-1 text-sm text-slate-400">{record.owner}</p>
                  </div>
                  <div className="grid gap-3 md:grid-cols-3">
                    <div className="rounded-2xl border border-white/5 bg-white/5 px-4 py-3 text-sm text-slate-200">Breach in {record.timeToBreachHours}h</div>
                    <div className="rounded-2xl border border-white/5 bg-white/5 px-4 py-3 text-sm text-slate-200">{record.breachProbability}% probability</div>
                    <div className="rounded-2xl border border-accent/20 bg-accent/10 px-4 py-3 text-sm text-accent">{record.action}</div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </LivePlatformShell>
  );
}

