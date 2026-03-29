"use client";

import { Card } from "@/components/ui/card";
import { SectionHeader } from "@/components/sections/section-header";
import { LivePlatformShell } from "@/components/layout/live-platform-shell";

export default function SpendIntelligencePage() {
  return (
    <LivePlatformShell>
      {({ snapshot }) => (
        <div className="space-y-6">
          <SectionHeader
            eyebrow="Intelligence Agents"
            title="Spend Intelligence Dashboard"
            description="Detect duplicate vendor payments, procurement anomalies, overpriced contracts, and cloud spend optimization opportunities."
          />
          <div className="grid gap-6 xl:grid-cols-3">
            <Card>
              <p className="text-sm text-slate-400">Total Spend Under Review</p>
              <p className="mt-2 text-4xl font-semibold text-white">${snapshot.intelligenceAgents.spendIntelligence.totalSpend.toLocaleString()}</p>
            </Card>
            <Card>
              <p className="text-sm text-slate-400">Optimization Potential</p>
              <p className="mt-2 text-4xl font-semibold text-white">{snapshot.intelligenceAgents.spendIntelligence.optimizationPotentialPercent}%</p>
            </Card>
            <Card>
              <p className="text-sm text-slate-400">Agent Advantage</p>
              <p className="mt-2 text-sm leading-7 text-slate-300">Aegiphora correlates spend anomalies with identity compromise, vendor risk, and suspicious approval paths.</p>
            </Card>
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            {snapshot.intelligenceAgents.spendIntelligence.vendors.map((vendor) => (
              <Card key={vendor.vendor}>
                <p className="text-lg font-medium text-white">{vendor.vendor}</p>
                <p className="mt-1 text-sm text-slate-400">{vendor.category}</p>
                <div className="mt-4 space-y-2 text-sm text-slate-300">
                  <p>Spend: ${vendor.amount.toLocaleString()}</p>
                  <p>Benchmark delta: {vendor.benchmarkDelta}%</p>
                  <p>Anomaly score: {vendor.anomalyScore}</p>
                </div>
                <p className="mt-4 text-sm text-accent">{vendor.recommendation}</p>
              </Card>
            ))}
          </div>
        </div>
      )}
    </LivePlatformShell>
  );
}

