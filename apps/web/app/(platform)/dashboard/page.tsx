"use client";

import { AlertTable } from "@/components/sections/alert-table";
import { AssetBarChart } from "@/components/charts/asset-bar-chart";
import { DomainRiskChart } from "@/components/charts/domain-risk-chart";
import { RiskTrendChart } from "@/components/charts/risk-trend-chart";
import { UtilizationHeatmap } from "@/components/charts/utilization-heatmap";
import { SectionHeader } from "@/components/sections/section-header";
import { InsightFeed } from "@/components/sections/insight-feed";
import { MetricCardTile } from "@/components/sections/metric-card";
import { AssistantPanel } from "@/components/sections/assistant-panel";
import { Card } from "@/components/ui/card";
import { LivePlatformShell } from "@/components/layout/live-platform-shell";

export default function DashboardPage() {
  return (
    <LivePlatformShell>
      {({ snapshot }) => (
        <div className="space-y-6">
          <SectionHeader
            eyebrow="Main Dashboard"
            title="Unified Cyber Defense Overview"
            description="Realtime risk scoring, threat trends, affected assets, and AI-generated situational awareness across the enterprise."
          />

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {snapshot.metricCards.map((card) => (
              <MetricCardTile key={card.label} card={card} />
            ))}
          </div>

          <div className="grid gap-6 xl:grid-cols-[1.7fr,1fr]">
            <RiskTrendChart data={snapshot.riskTrend} />
            <Card className="flex h-[360px] flex-col justify-between">
              <div>
                <p className="text-lg font-medium text-white">AI Executive Summary</p>
                <p className="mt-4 text-sm leading-7 text-slate-300">{snapshot.executiveSummary}</p>
              </div>
              <div className="rounded-2xl border border-accent/20 bg-accent/10 p-4">
                <p className="text-xs uppercase tracking-[0.35em] text-accent">Autonomous Response</p>
                <p className="mt-2 text-sm text-slate-200">Playbooks are ready to isolate impacted endpoints, disable risky accounts, and launch guided threat hunting sequences.</p>
              </div>
            </Card>
          </div>

          <div className="grid gap-6 xl:grid-cols-[1.5fr,1fr]">
            <AlertTable alerts={snapshot.alerts} />
            <AssetBarChart data={snapshot.endpoints} />
          </div>

          <div className="grid gap-6 xl:grid-cols-[1.15fr,1fr]">
            <DomainRiskChart data={snapshot.advancedCharts.riskByDomain} />
            <UtilizationHeatmap data={snapshot.advancedCharts.utilizationHeatmap} />
          </div>

          <div className="grid gap-6 xl:grid-cols-[1.3fr,1fr]">
            <Card>
              <p className="text-lg font-medium text-white">Priority Assets</p>
              <div className="mt-5 space-y-3">
                {snapshot.endpoints.map((endpoint) => (
                  <div key={endpoint.id} className="flex items-center justify-between rounded-2xl border border-white/5 bg-white/5 p-4">
                    <div>
                      <p className="font-medium text-white">{endpoint.hostname}</p>
                      <p className="text-sm text-slate-400">{endpoint.owner} · {endpoint.os}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-semibold text-white">{endpoint.riskScore}</p>
                      <p className="text-xs uppercase tracking-[0.2em] text-slate-500">{endpoint.status}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
            <InsightFeed insights={snapshot.insights} />
          </div>

          <div className="grid gap-6 xl:grid-cols-[1.2fr,1fr]">
            <Card>
              <p className="text-lg font-medium text-white">Intelligence Agents Layer</p>
              <div className="mt-5 grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-white/5 bg-white/5 p-4">
                  <p className="text-sm text-slate-400">Spend Optimization</p>
                  <p className="mt-2 text-2xl font-semibold text-white">{snapshot.intelligenceAgents.spendIntelligence.optimizationPotentialPercent}%</p>
                  <p className="mt-2 text-sm text-slate-300">Cost reduction opportunity tied to vendor, cloud, and identity risk.</p>
                </div>
                <div className="rounded-2xl border border-white/5 bg-white/5 p-4">
                  <p className="text-sm text-slate-400">SLA Pressure</p>
                  <p className="mt-2 text-2xl font-semibold text-white">{snapshot.intelligenceAgents.slaMonitoring.atRiskServices}</p>
                  <p className="mt-2 text-sm text-slate-300">Services at risk of breach under current cyber and workload conditions.</p>
                </div>
                <div className="rounded-2xl border border-white/5 bg-white/5 p-4">
                  <p className="text-sm text-slate-400">Resource Waste</p>
                  <p className="mt-2 text-2xl font-semibold text-white">{snapshot.intelligenceAgents.resourceOptimization.consolidationCandidates}</p>
                  <p className="mt-2 text-sm text-slate-300">Underused assets that also increase exposure and maintenance cost.</p>
                </div>
                <div className="rounded-2xl border border-white/5 bg-white/5 p-4">
                  <p className="text-sm text-slate-400">FinOps Variance</p>
                  <p className="mt-2 text-2xl font-semibold text-white">{snapshot.intelligenceAgents.finOps.unreconciledVariance}%</p>
                  <p className="mt-2 text-sm text-slate-300">Billing and reconciliation drift explained by system and usage anomalies.</p>
                </div>
              </div>
            </Card>
            <AssistantPanel />
          </div>
        </div>
      )}
    </LivePlatformShell>
  );
}
