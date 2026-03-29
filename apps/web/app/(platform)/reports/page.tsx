"use client";

import { useEffect, useState } from "react";
import type { DatabaseConnectionStatus, Severity } from "@aegiphora/shared";
import Image from "next/image";
import { Activity, AlertTriangle, BriefcaseBusiness, Database, Download, FileSpreadsheet, Printer, ShieldAlert, Users } from "lucide-react";
import { DomainRiskChart } from "@/components/charts/domain-risk-chart";
import { RiskTrendChart } from "@/components/charts/risk-trend-chart";
import { UtilizationHeatmap } from "@/components/charts/utilization-heatmap";
import { LivePlatformShell } from "@/components/layout/live-platform-shell";
import { InsightFeed } from "@/components/sections/insight-feed";
import { SectionHeader } from "@/components/sections/section-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getDatabaseStatus } from "@/lib/api";
import { downloadExecutiveJson, downloadIncidentCsv, openPrintableReport } from "@/lib/reporting";

const severityStyles: Record<Severity, string> = {
  critical: "border-rose-400/30 bg-rose-500/10 text-rose-200",
  high: "border-amber-400/30 bg-amber-500/10 text-amber-100",
  medium: "border-sky-400/30 bg-sky-500/10 text-sky-100",
  low: "border-emerald-400/30 bg-emerald-500/10 text-emerald-100"
};

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  }).format(value);
}

export default function ReportsPage() {
  const [databaseStatus, setDatabaseStatus] = useState<DatabaseConnectionStatus | null>(null);

  useEffect(() => {
    let cancelled = false;

    const loadStatus = async () => {
      try {
        const nextStatus = await getDatabaseStatus();
        if (!cancelled) {
          setDatabaseStatus(nextStatus);
        }
      } catch {
        if (!cancelled) {
          setDatabaseStatus(null);
        }
      }
    };

    loadStatus();
    const timer = setInterval(loadStatus, 4000);

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, []);

  return (
    <LivePlatformShell>
      {({ snapshot, connected }) => {
        const severityCounts = {
          critical: snapshot.alerts.filter((alert) => alert.severity === "critical").length,
          high: snapshot.alerts.filter((alert) => alert.severity === "high").length,
          medium: snapshot.alerts.filter((alert) => alert.severity === "medium").length,
          low: snapshot.alerts.filter((alert) => alert.severity === "low").length
        };
        const highestIdentityRisk = snapshot.identities.length > 0 ? Math.max(...snapshot.identities.map((identity) => identity.riskScore)) : 0;
        const topVendors = snapshot.intelligenceAgents.spendIntelligence.vendors.slice(0, 6);
        const topIdentityRisks = [...snapshot.identities].sort((left, right) => right.riskScore - left.riskScore).slice(0, 6);
        const topIncidents = [...snapshot.incidents].sort((left, right) => right.riskScore - left.riskScore).slice(0, 6);
        const liveDatabase = databaseStatus?.connected && Boolean(databaseStatus.database);
        const sourceLabel = liveDatabase
          ? `Live ${databaseStatus?.engine?.toUpperCase()} data from ${databaseStatus?.database}`
          : connected
            ? "API snapshot active, but no live database connection is confirmed"
            : "Demo or offline fallback may be visible until the API and database session are active";

        return (
          <div className="space-y-6">
            <SectionHeader
              eyebrow="Reports & Analytics"
              title="Executive Reporting Studio"
              description="Generate leadership-ready intelligence briefs, verify the current data source, and review deeper security, operational, and financial analysis from the active Aegiphora snapshot."
            />

            <div className="grid gap-6 xl:grid-cols-[1.3fr,0.95fr]">
              <Card>
                <div className="grid gap-6 xl:grid-cols-[120px,minmax(0,1fr)]">
                  <div className="flex items-start justify-center xl:justify-start">
                    <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-[32px] border border-accent/25 bg-gradient-to-br from-[#0c2e57] via-[#0d1b35] to-[#08101f] shadow-glow">
                      <Image
                        src="/aegiphora-logo.png"
                        alt="Aegiphora logo"
                        width={84}
                        height={84}
                        className="h-[5.25rem] w-[5.25rem] object-contain saturate-150 brightness-110 drop-shadow-[0_0_28px_rgba(79,209,224,0.4)]"
                      />
                    </div>
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs uppercase tracking-[0.35em] text-accent">Executive Brief</p>
                    <h3 className="mt-2 max-w-4xl text-2xl font-semibold leading-tight text-white md:text-4xl">Aegiphora Strategic Situation Report</h3>
                    <p className="mt-4 max-w-4xl text-base leading-8 text-slate-300">{snapshot.executiveSummary}</p>

                    <div className="mt-5 flex flex-wrap items-center gap-3">
                      <div className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm ${liveDatabase ? "border-emerald-400/30 bg-emerald-500/10 text-emerald-100" : "border-amber-400/30 bg-amber-500/10 text-amber-100"}`}>
                        <Database className="h-4 w-4" />
                        <span>{sourceLabel}</span>
                      </div>
                      {databaseStatus?.lastRefreshAt ? (
                        <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-300">
                          <Activity className="h-4 w-4 text-accent" />
                          <span>Last refresh {new Date(databaseStatus.lastRefreshAt).toLocaleString()}</span>
                        </div>
                      ) : null}
                    </div>

                    <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                      <Button className="min-h-12 justify-center px-5 py-3" onClick={() => openPrintableReport(snapshot, sourceLabel)}>
                        <Printer className="h-4 w-4 shrink-0" />
                        <span>Print Brief</span>
                      </Button>
                      <Button variant="secondary" className="min-h-12 justify-center px-5 py-3" onClick={() => downloadIncidentCsv(snapshot)}>
                        <FileSpreadsheet className="h-4 w-4 shrink-0" />
                        <span>Incident CSV</span>
                      </Button>
                      <Button variant="secondary" className="min-h-12 justify-center px-5 py-3" onClick={() => downloadExecutiveJson(snapshot)}>
                        <Download className="h-4 w-4 shrink-0" />
                        <span>Executive JSON</span>
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>

              <Card>
                <p className="text-lg font-medium text-white">Report Snapshot</p>
                <div className="mt-5 grid gap-4 sm:grid-cols-[1.08fr,0.92fr]">
                  <div className="rounded-3xl border border-white/6 bg-gradient-to-br from-[#162536] via-[#1b2838] to-[#222633] p-5">
                    <p className="text-sm font-medium text-slate-200">Severity Mix</p>
                    <div className="mt-4 grid grid-cols-2 gap-3">
                      {(["critical", "high", "medium", "low"] as const).map((severity) => (
                        <div key={severity} className={`min-h-[112px] rounded-3xl border px-4 py-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] ${severityStyles[severity]}`}>
                          <p className="text-[11px] font-semibold uppercase tracking-[0.18em]">{severity}</p>
                          <p className="mt-5 text-4xl font-semibold leading-none">{severityCounts[severity]}</p>
                          <p className="mt-3 text-xs opacity-80">{severity === "critical" ? "Immediate response" : severity === "high" ? "Escalated watch" : severity === "medium" ? "Analyst queue" : "Observed baseline"}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="grid gap-4">
                    <div className="rounded-3xl border border-sky-400/12 bg-gradient-to-br from-sky-500/14 via-[#1d3042] to-[#222736] p-5">
                      <p className="text-sm font-medium text-slate-200">Highest identity risk</p>
                      <div className="mt-4 flex items-end justify-between gap-4">
                        <p className="text-5xl font-semibold leading-none text-white">{highestIdentityRisk}</p>
                        <div className="rounded-2xl border border-sky-400/20 bg-sky-400/10 px-3 py-2 text-xs font-medium uppercase tracking-[0.16em] text-sky-100">
                          Identity
                        </div>
                      </div>
                      <p className="mt-4 max-w-[18rem] text-sm leading-6 text-slate-300">Derived from the current identity analytics stream and correlated suspicious access patterns.</p>
                    </div>
                    <div className="rounded-3xl border border-emerald-400/12 bg-gradient-to-br from-emerald-500/14 via-[#1d2f35] to-[#222736] p-5">
                      <p className="text-sm font-medium text-slate-200">Optimization potential</p>
                      <div className="mt-4 flex items-end justify-between gap-4">
                        <p className="text-5xl font-semibold leading-none text-white">{snapshot.intelligenceAgents.spendIntelligence.optimizationPotentialPercent}%</p>
                        <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 px-3 py-2 text-xs font-medium uppercase tracking-[0.16em] text-emerald-100">
                          FinOps
                        </div>
                      </div>
                      <p className="mt-4 max-w-[18rem] text-sm leading-6 text-slate-300">Spend intelligence opportunity based on the current financial variance and vendor anomaly posture.</p>
                    </div>
                  </div>
                </div>
              </Card>
            </div>

            <div className="grid gap-6 xl:grid-cols-[1.35fr,1fr]">
              <RiskTrendChart data={snapshot.riskTrend} />
              <DomainRiskChart data={snapshot.advancedCharts.riskByDomain} />
            </div>

            <div className="grid gap-6 xl:grid-cols-[1.1fr,1fr]">
              <UtilizationHeatmap data={snapshot.advancedCharts.utilizationHeatmap} />
              <Card>
                <p className="text-lg font-medium text-white">Narrative Summary</p>
                <div className="mt-5 space-y-4">
                  <div className="rounded-2xl border border-white/5 bg-white/5 p-4">
                    <div className="flex items-center gap-3">
                      <ShieldAlert className="h-4 w-4 text-accent" />
                      <p className="text-xs uppercase tracking-[0.26em] text-slate-500">Security Posture</p>
                    </div>
                    <p className="mt-3 text-sm leading-7 text-slate-300">
                      {snapshot.alerts.length > 0
                        ? `${snapshot.alerts.length} active alerts and ${snapshot.incidents.length} incidents are currently influencing the global risk score. The top incident remains ${topIncidents[0]?.title ?? "unassigned"} with a risk score of ${topIncidents[0]?.riskScore ?? 0}.`
                        : "No active high-confidence incidents are visible in the current reporting window."}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/5 bg-white/5 p-4">
                    <div className="flex items-center gap-3">
                      <BriefcaseBusiness className="h-4 w-4 text-accent" />
                      <p className="text-xs uppercase tracking-[0.26em] text-slate-500">Business Impact</p>
                    </div>
                    <p className="mt-3 text-sm leading-7 text-slate-300">
                      Spend analysis tracks {topVendors.length} visible vendor lanes with total modeled exposure of {formatCurrency(snapshot.intelligenceAgents.spendIntelligence.totalSpend)}. SLA monitoring currently flags {snapshot.intelligenceAgents.slaMonitoring.atRiskServices} services with an average time-to-breach of {snapshot.intelligenceAgents.slaMonitoring.averageTimeToBreachHours} hours.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/5 bg-white/5 p-4">
                    <div className="flex items-center gap-3">
                      <Users className="h-4 w-4 text-accent" />
                      <p className="text-xs uppercase tracking-[0.26em] text-slate-500">Operational Guidance</p>
                    </div>
                    <p className="mt-3 text-sm leading-7 text-slate-300">
                      Resource optimization identifies {snapshot.intelligenceAgents.resourceOptimization.consolidationCandidates} consolidation candidates, while identity analytics shows {snapshot.identities.filter((identity) => identity.riskScore >= 70).length} elevated identities requiring analyst validation or automated control enforcement.
                    </p>
                  </div>
                </div>
              </Card>
            </div>

            <div className="grid gap-6 xl:grid-cols-[1.08fr,0.92fr]">
              <Card>
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-lg font-medium text-white">Top Identity Exposure</p>
                    <p className="text-sm text-slate-400">Highest-risk identities from the active snapshot, useful for incident review and access validation.</p>
                  </div>
                  <Users className="h-5 w-5 text-accent" />
                </div>
                <div className="mt-5 space-y-3">
                  {topIdentityRisks.length > 0 ? (
                    topIdentityRisks.map((identity) => (
                      <div key={identity.id} className="grid gap-3 rounded-2xl border border-white/5 bg-white/5 p-4 md:grid-cols-[minmax(0,1.2fr),160px,110px]">
                        <div className="min-w-0">
                          <p className="truncate text-base font-medium text-white">{identity.user}</p>
                          <p className="mt-1 text-sm text-slate-400">{identity.role} · {identity.department}</p>
                          <p className="mt-2 text-sm leading-6 text-slate-300">{identity.anomaly}</p>
                        </div>
                        <div className="rounded-2xl border border-white/5 bg-slate-950/60 px-4 py-3 text-sm text-slate-300">
                          <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Last Login</p>
                          <p className="mt-2 leading-6">{new Date(identity.lastLogin).toLocaleString()}</p>
                        </div>
                        <div className="rounded-2xl border border-accent/20 bg-accent/10 px-4 py-3 text-center">
                          <p className="text-xs uppercase tracking-[0.2em] text-accent">Risk</p>
                          <p className="mt-2 text-3xl font-semibold text-white">{identity.riskScore}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="rounded-2xl border border-white/5 bg-white/5 p-4 text-sm text-slate-400">No identity-risk records are currently visible in the active snapshot.</div>
                  )}
                </div>
              </Card>

              <Card>
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-lg font-medium text-white">Financial & SLA Focus</p>
                    <p className="text-sm text-slate-400">Priority vendor spend anomalies and services most likely to breach SLA windows.</p>
                  </div>
                  <AlertTriangle className="h-5 w-5 text-accent" />
                </div>

                <div className="mt-5 space-y-4">
                  <div className="rounded-2xl border border-white/5 bg-white/5 p-4">
                    <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Top Spend Anomalies</p>
                    <div className="mt-4 space-y-3">
                      {topVendors.length > 0 ? (
                        topVendors.map((vendor) => (
                          <div key={vendor.vendor} className="rounded-2xl border border-accent/15 bg-accent/10 p-4">
                            <div className="flex items-start justify-between gap-4">
                              <div className="min-w-0">
                                <p className="truncate font-medium text-white">{vendor.vendor}</p>
                                <p className="mt-1 text-sm text-slate-300">{vendor.recommendation}</p>
                              </div>
                              <div className="text-right">
                                <p className="text-sm font-medium text-white">{formatCurrency(vendor.amount)}</p>
                                <p className="mt-1 text-xs uppercase tracking-[0.18em] text-accent">Delta {vendor.benchmarkDelta}%</p>
                              </div>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="rounded-2xl border border-white/5 bg-slate-950/60 p-4 text-sm text-slate-400">No spend-intelligence records are available yet.</div>
                      )}
                    </div>
                  </div>

                  <div className="rounded-2xl border border-white/5 bg-white/5 p-4">
                    <p className="text-xs uppercase tracking-[0.24em] text-slate-500">SLA Risk Queue</p>
                    <div className="mt-4 space-y-3">
                      {snapshot.intelligenceAgents.slaMonitoring.records.slice(0, 5).map((record) => (
                        <div key={record.service} className="rounded-2xl border border-white/5 bg-slate-950/60 p-4">
                          <div className="flex items-start justify-between gap-4">
                            <div className="min-w-0">
                              <p className="truncate font-medium text-white">{record.service}</p>
                              <p className="mt-1 text-sm text-slate-400">{record.owner}</p>
                              <p className="mt-2 text-sm text-slate-300">{record.action}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-medium text-white">{record.timeToBreachHours}h</p>
                              <p className="mt-1 text-xs uppercase tracking-[0.18em] text-amber-200">{record.breachProbability}% breach</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </Card>
            </div>

            <div className="grid gap-6 xl:grid-cols-[1.1fr,0.9fr]">
              <Card>
                <p className="text-lg font-medium text-white">Priority Incident Ledger</p>
                <p className="mt-1 text-sm text-slate-400">Analyst-ready incident rows with severity, ownership, and current risk posture.</p>
                <div className="mt-5 space-y-3">
                  {topIncidents.length > 0 ? (
                    topIncidents.map((incident) => (
                      <div key={incident.id} className="grid gap-4 rounded-2xl border border-white/5 bg-white/5 p-4 xl:grid-cols-[minmax(0,1.3fr),120px,150px]">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className={`rounded-full border px-3 py-1 text-xs uppercase tracking-[0.22em] ${severityStyles[incident.severity]}`}>{incident.severity}</span>
                            <span className="rounded-full border border-white/10 bg-slate-950/60 px-3 py-1 text-xs uppercase tracking-[0.22em] text-slate-300">{incident.status}</span>
                          </div>
                          <p className="mt-3 text-lg font-medium text-white">{incident.title}</p>
                          <p className="mt-2 text-sm leading-7 text-slate-300">{incident.summary}</p>
                        </div>
                        <div className="rounded-2xl border border-white/5 bg-slate-950/60 px-4 py-3 text-sm text-slate-300">
                          <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Asset</p>
                          <p className="mt-2 leading-6">{incident.asset}</p>
                          <p className="mt-3 text-xs uppercase tracking-[0.2em] text-slate-500">Owner</p>
                          <p className="mt-2 leading-6">{incident.owner}</p>
                        </div>
                        <div className="grid gap-3">
                          <div className="rounded-2xl border border-accent/20 bg-accent/10 px-4 py-3 text-center">
                            <p className="text-xs uppercase tracking-[0.2em] text-accent">Risk</p>
                            <p className="mt-2 text-3xl font-semibold text-white">{incident.riskScore}</p>
                          </div>
                          <div className="rounded-2xl border border-white/5 bg-slate-950/60 px-4 py-3 text-sm text-slate-300">
                            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Created</p>
                            <p className="mt-2 leading-6">{new Date(incident.createdAt).toLocaleString()}</p>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="rounded-2xl border border-white/5 bg-white/5 p-4 text-sm text-slate-400">No correlated incidents are currently present in the active snapshot.</div>
                  )}
                </div>
              </Card>

              <div className="space-y-6">
                <InsightFeed insights={snapshot.insights} />

                <Card>
                  <p className="text-lg font-medium text-white">Sample Data for neurex</p>
                  <p className="mt-3 text-sm leading-7 text-slate-300">
                    If the database session is not yet connected, you can still exercise the live workflow with the prepared MySQL dataset for suspicious logins, spend analytics, SLA monitoring, and resource optimization.
                  </p>
                  <div className="mt-5 rounded-2xl border border-accent/20 bg-accent/10 p-4">
                    <p className="text-xs uppercase tracking-[0.3em] text-accent">Import File</p>
                    <a href="/sample-data-neurex.sql" download className="mt-2 inline-block text-sm text-slate-100 underline decoration-accent/50 underline-offset-4">
                      Download sample-data-neurex.sql
                    </a>
                  </div>
                  <div className="mt-4 rounded-2xl border border-white/5 bg-white/5 p-4">
                    <p className="text-sm text-slate-300">Import command example:</p>
                    <pre className="mt-3 overflow-x-auto rounded-2xl bg-slate-950/70 p-4 text-xs text-slate-200">
mysql -u root -p neurex &lt; docs/sample-data-neurex.sql
                    </pre>
                  </div>
                </Card>
              </div>
            </div>
          </div>
        );
      }}
    </LivePlatformShell>
  );
}
