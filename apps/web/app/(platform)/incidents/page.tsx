"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { AlertTriangle, BellRing, ShieldCheck, Siren, Sparkles } from "lucide-react";
import type { AlertRecord, AlertWorkflowAction } from "@aegiphora/shared";
import { runIncidentWorkflowAction } from "@/lib/api";
import { LivePlatformShell } from "@/components/layout/live-platform-shell";
import { WorldHeatmap } from "@/components/sections/world-heatmap";
import { SectionHeader } from "@/components/sections/section-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatDate, severityClass } from "@/lib/utils";

const severityFilters = ["all", "critical", "high", "medium", "low"] as const;

export default function IncidentsPage() {
  const [activeFilter, setActiveFilter] = useState<(typeof severityFilters)[number]>("all");
  const [lastAction, setLastAction] = useState("");
  const [activeWorkflowAction, setActiveWorkflowAction] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <LivePlatformShell>
      {({ snapshot }) => {
        const combinedAlerts = [...snapshot.incidents, ...snapshot.alerts].sort((left, right) => right.riskScore - left.riskScore);
        const filteredAlerts = combinedAlerts.filter((alert) => activeFilter === "all" || alert.severity === activeFilter);
        const selectedAlert = filteredAlerts[0] ?? combinedAlerts[0];
        const criticalCount = combinedAlerts.filter((alert) => alert.severity === "critical").length;
        const highCount = combinedAlerts.filter((alert) => alert.severity === "high").length;
        const suspiciousLocations = useMemo(() => snapshot.network.geoHeatPoints.slice(0, 6), [snapshot.network.geoHeatPoints]);

        return (
          <div className="space-y-6">
            <SectionHeader
              eyebrow="Incidents & Alerts"
              title="Alert Operations Center"
              description="A highly detailed analyst workspace with live alert pressure, geo-tracking, correlation context, and direct access to deep investigations."
            />
            {lastAction ? (
              <Card className="border border-accent/20 bg-accent/10">
                <p className="text-sm text-slate-100">{lastAction}</p>
              </Card>
            ) : null}

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <Card>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-400">Active Alerts</p>
                    <p className="mt-2 text-3xl font-semibold text-white">{combinedAlerts.length}</p>
                  </div>
                  <BellRing className="h-8 w-8 text-accent" />
                </div>
              </Card>
              <Card>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-400">Critical Alerts</p>
                    <p className="mt-2 text-3xl font-semibold text-white">{criticalCount}</p>
                  </div>
                  <Siren className="h-8 w-8 text-rose-300" />
                </div>
              </Card>
              <Card>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-400">High Severity</p>
                    <p className="mt-2 text-3xl font-semibold text-white">{highCount}</p>
                  </div>
                  <AlertTriangle className="h-8 w-8 text-orange-300" />
                </div>
              </Card>
              <Card>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-400">Autonomous Readiness</p>
                    <p className="mt-2 text-3xl font-semibold text-white">{snapshot.incidents.length > 0 ? "Ready" : "Monitoring"}</p>
                  </div>
                  <ShieldCheck className="h-8 w-8 text-emerald-300" />
                </div>
              </Card>
            </div>

            <div className="grid gap-6 xl:grid-cols-[1.35fr,1fr]">
              <WorldHeatmap
                points={snapshot.network.geoHeatPoints}
                title="Alert Location Heatmap"
                description="Hover each hotspot to inspect the suspicious location, severity intensity, and live context."
              />
              <Card>
                <p className="text-lg font-medium text-white">Alert Filter & Live Summary</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {severityFilters.map((filter) => (
                    <Button
                      key={filter}
                      variant={activeFilter === filter ? "default" : "secondary"}
                      size="sm"
                      onClick={() => setActiveFilter(filter)}
                    >
                      {filter}
                    </Button>
                  ))}
                </div>
                <div className="mt-5 space-y-3">
                  {suspiciousLocations.map((point) => (
                    <div key={point.id} className="rounded-2xl border border-rose-400/15 bg-rose-500/10 p-4">
                      <div className="flex items-center justify-between gap-3">
                        <p className="font-medium text-white">{point.label}</p>
                        <Badge className="bg-rose-500/15 text-rose-200 ring-1 ring-rose-400/30">Heat {point.intensity}</Badge>
                      </div>
                      <p className="mt-2 text-sm text-slate-300">{point.detail}</p>
                    </div>
                  ))}
                </div>
              </Card>
            </div>

            <div className="grid gap-6 xl:grid-cols-[1.45fr,1fr]">
              <Card>
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div>
                    <p className="text-lg font-medium text-white">Detailed Alert Feed</p>
                    <p className="text-sm text-slate-400">Live triage queue with severity, owners, sources, and response readiness.</p>
                  </div>
                  <Badge className="bg-accent/15 text-accent ring-1 ring-accent/30">{filteredAlerts.length} visible alerts</Badge>
                </div>

                <div className="mt-5 space-y-3">
                  {filteredAlerts.map((alert) => (
                    <div key={alert.id} className="rounded-2xl border border-white/5 bg-white/5 p-4">
                      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr),auto]">
                        <div className="min-w-0">
                          <div className="flex flex-col gap-3">
                            <p className="max-w-3xl text-lg font-medium leading-9 text-white md:text-2xl">{alert.title}</p>
                            <div className="flex flex-wrap items-center gap-3">
                              <Badge className={severityClass(alert.severity)}>{alert.severity}</Badge>
                              <Badge className="bg-white/5 text-slate-200 ring-1 ring-white/10">{alert.status}</Badge>
                            </div>
                          </div>
                          <p className="mt-4 max-w-3xl text-sm leading-8 text-slate-300 md:text-base">{alert.summary}</p>
                          <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                            <div className="rounded-2xl border border-white/5 bg-slate-950/40 px-4 py-3 text-sm text-slate-300 break-words">
                              <span className="text-slate-500">ID:</span> {alert.id}
                            </div>
                            <div className="rounded-2xl border border-white/5 bg-slate-950/40 px-4 py-3 text-sm text-slate-300 break-words">
                              <span className="text-slate-500">Asset:</span> {alert.asset}
                            </div>
                            <div className="rounded-2xl border border-white/5 bg-slate-950/40 px-4 py-3 text-sm text-slate-300 break-words">
                              <span className="text-slate-500">Owner:</span> {alert.owner}
                            </div>
                            <div className="rounded-2xl border border-white/5 bg-slate-950/40 px-4 py-3 text-sm text-slate-300 break-words">
                              <span className="text-slate-500">Source:</span> {alert.source}
                            </div>
                          </div>
                        </div>
                        <div className="grid shrink-0 gap-2 sm:grid-cols-3 xl:grid-cols-1">
                          {alert.id.startsWith("INC-") ? (
                            <Link href={`/incidents/${alert.id}`}>
                              <Button size="sm" className="w-full justify-center px-4 py-3">Investigate</Button>
                            </Link>
                          ) : (
                            <Button
                              size="sm"
                              className="w-full justify-center px-4 py-3"
                              disabled={isPending && activeWorkflowAction === `${alert.id}:triage`}
                              onClick={() => {
                                setActiveWorkflowAction(`${alert.id}:triage`);
                                startTransition(async () => {
                                  const result = await runIncidentWorkflowAction(alert.id, "triage" satisfies AlertWorkflowAction);
                                  setLastAction(`${alert.title}: ${result.action} ${result.status}`);
                                  setActiveWorkflowAction(null);
                                });
                              }}
                            >
                              {isPending && activeWorkflowAction === `${alert.id}:triage` ? "Working..." : "Triage"}
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="secondary"
                            className="w-full justify-center px-4 py-3"
                            disabled={isPending && activeWorkflowAction === `${alert.id}:assign`}
                            onClick={() => {
                              setActiveWorkflowAction(`${alert.id}:assign`);
                              startTransition(async () => {
                                const result = await runIncidentWorkflowAction(alert.id, "assign" satisfies AlertWorkflowAction);
                                setLastAction(`${alert.title}: ${result.action} ${result.status}`);
                                setActiveWorkflowAction(null);
                              });
                            }}
                          >
                            {isPending && activeWorkflowAction === `${alert.id}:assign` ? "Working..." : "Assign"}
                          </Button>
                          <Button
                            size="sm"
                            variant="secondary"
                            className="w-full justify-center px-4 py-3"
                            disabled={isPending && activeWorkflowAction === `${alert.id}:escalate`}
                            onClick={() => {
                              setActiveWorkflowAction(`${alert.id}:escalate`);
                              startTransition(async () => {
                                const result = await runIncidentWorkflowAction(alert.id, "escalate" satisfies AlertWorkflowAction);
                                setLastAction(`${alert.title}: ${result.action} ${result.status}`);
                                setActiveWorkflowAction(null);
                              });
                            }}
                          >
                            {isPending && activeWorkflowAction === `${alert.id}:escalate` ? "Working..." : "Escalate"}
                          </Button>
                        </div>
                      </div>
                      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-xs uppercase tracking-[0.24em] text-slate-500">
                        <span>{formatDate(alert.createdAt)}</span>
                        <span>Risk {alert.riskScore}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              <Card>
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-lg font-medium text-white">Selected Alert Focus</p>
                    <p className="text-sm text-slate-400">Deep context for the highest-priority alert in the current filter.</p>
                  </div>
                  <Sparkles className="h-6 w-6 text-accent" />
                </div>

                {selectedAlert ? (
                  <div className="mt-5 space-y-4">
                    <div className="rounded-2xl border border-accent/15 bg-accent/10 p-4">
                      <p className="font-medium text-white">{selectedAlert.title}</p>
                      <p className="mt-2 text-sm leading-7 text-slate-200">{selectedAlert.summary}</p>
                    </div>
                    <div className="rounded-2xl border border-white/5 bg-white/5 p-4">
                      <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Recommended Analyst Actions</p>
                      <div className="mt-3 space-y-2 text-sm text-slate-300">
                        <p>Validate source identity or host ownership.</p>
                        <p>Correlate nearby events and geo-located heat points.</p>
                        <p>Escalate if risk score remains above 80 after triage.</p>
                      </div>
                    </div>
                    <div className="rounded-2xl border border-white/5 bg-white/5 p-4">
                      <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Risk Context</p>
                      <p className="mt-3 text-sm text-slate-300">Severity: {selectedAlert.severity}</p>
                      <p className="mt-2 text-sm text-slate-300">Source: {selectedAlert.source}</p>
                      <p className="mt-2 text-sm text-slate-300">Asset: {selectedAlert.asset}</p>
                      <p className="mt-2 text-sm text-slate-300">Created: {formatDate(selectedAlert.createdAt)}</p>
                    </div>
                  </div>
                ) : (
                  <p className="mt-5 text-sm text-slate-400">No alerts available for the selected filter.</p>
                )}
              </Card>
            </div>
          </div>
        );
      }}
    </LivePlatformShell>
  );
}
