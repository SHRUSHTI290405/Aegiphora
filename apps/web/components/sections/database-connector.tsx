"use client";

import { useEffect, useState, useTransition } from "react";
import type { DatabaseAnalysisReport, DatabaseConnectionPayload, DatabaseConnectionStatus } from "@aegiphora/shared";
import { Database, ShieldCheck } from "lucide-react";
import { connectDatabase, disconnectDatabase, getDatabaseReport, getDatabaseStatus } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const defaultPayload: DatabaseConnectionPayload = {
  type: "mysql",
  host: "localhost",
  port: 3306,
  database: "neurex",
  username: "root",
  password: ""
};

export function DatabaseConnector() {
  const [form, setForm] = useState<DatabaseConnectionPayload>(defaultPayload);
  const [report, setReport] = useState<DatabaseAnalysisReport | null>(null);
  const [status, setStatus] = useState<DatabaseConnectionStatus | null>(null);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  const updateField = <K extends keyof DatabaseConnectionPayload>(key: K, value: DatabaseConnectionPayload[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const loadStatus = async () => {
    try {
      const [nextStatus, nextReport] = await Promise.all([getDatabaseStatus(), getDatabaseReport()]);
      setStatus(nextStatus);
      if (nextReport.connected) {
        setReport(nextReport);
      } else {
        setReport(null);
      }
    } catch {
      // Ignore transient backend restarts.
    }
  };

  const submit = () => {
    setError("");
    startTransition(async () => {
      try {
        const nextReport = await connectDatabase(form);
        setReport(nextReport);
        await loadStatus();
      } catch (submissionError) {
        setReport(null);
        setError(submissionError instanceof Error ? submissionError.message : "Unable to connect database");
      }
    });
  };

  const disconnect = () => {
    setError("");
    startTransition(async () => {
      try {
        await disconnectDatabase();
        await loadStatus();
      } catch (submissionError) {
        setError(submissionError instanceof Error ? submissionError.message : "Unable to disconnect database");
      }
    });
  };

  useEffect(() => {
    loadStatus();
    const timer = setInterval(loadStatus, 4000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="grid gap-6 xl:grid-cols-[1.05fr,1fr]">
      <Card>
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent/20 text-accent">
            <Database className="h-5 w-5" />
          </div>
          <div>
            <p className="text-lg font-medium text-white">Connect Your Database</p>
            <p className="text-sm text-slate-400">Provide connection details and Aegiphora will inspect tables, monitor them live, and drive analytics directly from your connected database.</p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <label className="space-y-2 text-sm text-slate-300">
            <span>Database Type</span>
            <select
              value={form.type}
              onChange={(event) => updateField("type", event.target.value as DatabaseConnectionPayload["type"])}
              className="flex h-11 w-full rounded-2xl border border-white/10 bg-slate-950/50 px-4 text-sm text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-glow/60"
            >
              <option value="mysql">MySQL</option>
              <option value="postgresql">PostgreSQL</option>
              <option value="sqlserver">SQL Server</option>
            </select>
          </label>
          <label className="space-y-2 text-sm text-slate-300">
            <span>Host</span>
            <Input value={form.host} onChange={(event) => updateField("host", event.target.value)} />
          </label>
          <label className="space-y-2 text-sm text-slate-300">
            <span>Port</span>
            <Input value={String(form.port)} onChange={(event) => updateField("port", Number(event.target.value) || 0)} />
          </label>
          <label className="space-y-2 text-sm text-slate-300">
            <span>Database Name</span>
            <Input value={form.database} onChange={(event) => updateField("database", event.target.value)} />
          </label>
          <label className="space-y-2 text-sm text-slate-300">
            <span>Username</span>
            <Input value={form.username} onChange={(event) => updateField("username", event.target.value)} />
          </label>
          <label className="space-y-2 text-sm text-slate-300">
            <span>Password</span>
            <Input type="password" value={form.password} onChange={(event) => updateField("password", event.target.value)} />
          </label>
        </div>

        <div className="mt-5 flex items-center gap-3">
          <Button onClick={submit} disabled={isPending}>
            {isPending ? "Connecting..." : "Connect and Analyze"}
          </Button>
          <Button variant="secondary" onClick={disconnect} disabled={isPending || !status?.connected}>
            Disconnect
          </Button>
          <p className="text-xs text-slate-500">Credentials are sent only to the backend API. The live session stays connected until you disconnect it or restart the server.</p>
        </div>

        {status ? (
          <div className="mt-4 rounded-2xl border border-white/5 bg-white/5 p-4">
            <p className="text-sm text-slate-400">Status: {status.connected ? "Connected" : "Disconnected"} {status.database ? `- ${status.database}` : ""}</p>
            <p className="mt-2 text-xs text-slate-500">
              {status.connected ? `Live refresh active. Tables: ${status.tableCount}. Last refresh: ${status.lastRefreshAt ?? "pending"}` : "No persistent database session yet."}
            </p>
          </div>
        ) : null}

        {error ? <p className="mt-4 text-sm text-rose-300">{error}</p> : null}
      </Card>

      <Card>
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-300">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-lg font-medium text-white">Database Intelligence</p>
            <p className="text-sm text-slate-400">Schema visibility, table discovery, suspicious-login alerts, and AI-driven observations.</p>
          </div>
        </div>

        {report ? (
          <div className="space-y-4">
            <div className="rounded-2xl border border-white/5 bg-white/5 p-4">
              <p className="text-sm text-slate-400">{report.engine} - {report.database}</p>
              <p className="mt-2 text-sm leading-7 text-slate-200">{report.summary}</p>
            </div>
            <div className="space-y-3">
              {report.insights.map((insight) => (
                <div key={insight.id} className="rounded-2xl border border-accent/15 bg-accent/10 p-4">
                  <p className="font-medium text-white">{insight.title}</p>
                  <p className="mt-2 text-sm text-slate-200">{insight.summary}</p>
                  <p className="mt-2 text-sm text-accent">{insight.impact}</p>
                </div>
              ))}
            </div>
            <div className="grid gap-3">
              {report.tables.map((table) => (
                <div key={table.name} className="rounded-2xl border border-white/5 bg-white/5 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-medium text-white">{table.name}</p>
                    <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Rows ~ {table.rowEstimate}</p>
                  </div>
                  <p className="mt-2 text-xs text-slate-400">{table.columns.map((column) => `${column.name}:${column.type}`).join(" - ")}</p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <p className="text-sm text-slate-400">No live database connected yet. Use the form to discover tables and receive analysis.</p>
        )}
      </Card>
    </div>
  );
}

