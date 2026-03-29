"use client";

import { Card } from "@/components/ui/card";
import { SectionHeader } from "@/components/sections/section-header";
import { LivePlatformShell } from "@/components/layout/live-platform-shell";

export default function FinancialOperationsPage() {
  return (
    <LivePlatformShell>
      {({ snapshot }) => (
        <div className="space-y-6">
          <SectionHeader
            eyebrow="Intelligence Agents"
            title="Financial Operations Dashboard"
            description="Reconcile transactions, identify usage-to-billing variance, and connect financial discrepancies back to cyber and operational causes."
          />
          <div className="grid gap-6 xl:grid-cols-3">
            <Card>
              <p className="text-sm text-slate-400">Unreconciled Variance</p>
              <p className="mt-2 text-4xl font-semibold text-white">{snapshot.intelligenceAgents.finOps.unreconciledVariance}%</p>
            </Card>
            <Card>
              <p className="text-sm text-slate-400">Root Cause AI</p>
              <p className="mt-2 text-sm leading-7 text-slate-300">Billing spikes, unauthorized API usage, and vendor discrepancies are analyzed together for faster closing and fraud detection.</p>
            </Card>
            <Card>
              <p className="text-sm text-slate-400">Cross-Impact</p>
              <p className="mt-2 text-sm leading-7 text-slate-300">Aegiphora ties financial anomalies to security incidents, approval risk, and operational misconfiguration.</p>
            </Card>
          </div>
          <div className="space-y-4">
            {snapshot.intelligenceAgents.finOps.records.map((record) => (
              <Card key={record.domain}>
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div>
                    <p className="text-lg font-medium text-white">{record.domain}</p>
                    <p className="mt-2 text-sm text-slate-300">{record.rootCause}</p>
                  </div>
                  <div className="grid gap-3 md:grid-cols-3">
                    <div className="rounded-2xl border border-white/5 bg-white/5 px-4 py-3 text-sm text-slate-200">Expected ${record.expectedCost.toLocaleString()}</div>
                    <div className="rounded-2xl border border-white/5 bg-white/5 px-4 py-3 text-sm text-slate-200">Actual ${record.actualCost.toLocaleString()}</div>
                    <div className="rounded-2xl border border-accent/20 bg-accent/10 px-4 py-3 text-sm text-accent">{record.variancePercent}% variance</div>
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

