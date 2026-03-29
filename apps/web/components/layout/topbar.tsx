"use client";

import { Bell, Search, ShieldAlert, Wifi } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

export function Topbar({ connected, alertCount, criticalCount }: { connected: boolean; alertCount: number; criticalCount: number }) {
  return (
    <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <p className="text-sm uppercase tracking-[0.32em] text-accent">Aegiphora Command</p>
        <h1 className="mt-2 text-3xl font-semibold text-white lg:text-4xl">The Future of Autonomous Cyber Defense</h1>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative w-full min-w-[240px] sm:w-[320px]">
          <Search className="pointer-events-none absolute left-4 top-3.5 h-4 w-4 text-slate-500" />
          <Input className="pl-10" placeholder="Search alerts, IOCs, users..." />
        </div>

        <Badge className={connected ? "bg-emerald-500/15 text-emerald-200 ring-1 ring-emerald-400/30" : "bg-slate-500/15 text-slate-300 ring-1 ring-slate-400/20"}>
          <Wifi className="mr-2 h-3.5 w-3.5" />
          {connected ? "Realtime Linked" : "Offline Mode"}
        </Badge>

        <div className="glass-panel flex items-center gap-3 rounded-2xl px-4 py-2 text-slate-200">
          <ShieldAlert className={criticalCount > 0 ? "h-5 w-5 text-rose-300" : "h-5 w-5"} />
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Alerts</p>
            <p className="text-sm font-medium text-white">{alertCount} active · {criticalCount} critical</p>
          </div>
          <Bell className={alertCount > 0 ? "h-5 w-5 text-accent" : "h-5 w-5"} />
        </div>
      </div>
    </div>
  );
}
