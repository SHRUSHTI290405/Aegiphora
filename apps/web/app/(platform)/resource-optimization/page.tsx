"use client";

import { Card } from "@/components/ui/card";
import { SectionHeader } from "@/components/sections/section-header";
import { LivePlatformShell } from "@/components/layout/live-platform-shell";

export default function ResourceOptimizationPage() {
  return (
    <LivePlatformShell>
      {({ snapshot }) => (
        <div className="space-y-6">
          <SectionHeader
            eyebrow="Intelligence Agents"
            title="Resource Optimization Dashboard"
            description="Optimize infrastructure, tools, and team workload while highlighting where waste also creates security exposure."
          />
          <div className="grid gap-6 xl:grid-cols-3">
            <Card>
              <p className="text-sm text-slate-400">Consolidation Candidates</p>
              <p className="mt-2 text-4xl font-semibold text-white">{snapshot.intelligenceAgents.resourceOptimization.consolidationCandidates}</p>
            </Card>
            <Card>
              <p className="text-sm text-slate-400">Average Utilization</p>
              <p className="mt-2 text-4xl font-semibold text-white">{snapshot.intelligenceAgents.resourceOptimization.averageUtilization}%</p>
            </Card>
            <Card>
              <p className="text-sm text-slate-400">AI Insight</p>
              <p className="mt-2 text-sm leading-7 text-slate-300">Unused or underutilized assets can simultaneously drive cost waste and expand the attack surface.</p>
            </Card>
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            {snapshot.intelligenceAgents.resourceOptimization.records.map((record) => (
              <Card key={record.resource}>
                <p className="text-lg font-medium text-white">{record.resource}</p>
                <div className="mt-4 space-y-2 text-sm text-slate-300">
                  <p>Utilization: {record.utilization}%</p>
                  <p>Waste score: {record.wasteScore}</p>
                  <p>Security risk: {record.securityRisk}</p>
                </div>
                <p className="mt-4 text-sm text-accent">{record.recommendation}</p>
              </Card>
            ))}
          </div>
        </div>
      )}
    </LivePlatformShell>
  );
}

