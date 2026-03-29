"use client";

import { Card } from "@/components/ui/card";
import { LivePlatformShell } from "@/components/layout/live-platform-shell";
import { SectionHeader } from "@/components/sections/section-header";

export default function IdentityPage() {
  return (
    <LivePlatformShell>
      {({ snapshot }) => (
        <div className="space-y-6">
          <SectionHeader
            eyebrow="Identity Security"
            title="Risky Users and Privilege Tracking"
            description="Detect login anomalies, privilege drift, and suspicious access patterns across workforce and service identities."
          />
          <div className="grid gap-6 lg:grid-cols-3">
            {snapshot.identities.map((identity) => (
              <Card key={identity.id}>
                <p className="text-lg font-medium text-white">{identity.user}</p>
                <p className="mt-1 text-sm text-slate-400">{identity.role} · {identity.department}</p>
                <div className="mt-4 rounded-2xl border border-white/5 bg-white/5 p-4">
                  <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Anomaly</p>
                  <p className="mt-2 text-sm text-slate-200">{identity.anomaly}</p>
                </div>
                <div className="mt-4 flex items-end justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Risk Score</p>
                    <p className="mt-1 text-3xl font-semibold text-white">{identity.riskScore}</p>
                  </div>
                  <p className="text-xs text-slate-500">Last login {new Date(identity.lastLogin).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </LivePlatformShell>
  );
}

