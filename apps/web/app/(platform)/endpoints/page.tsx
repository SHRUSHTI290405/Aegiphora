"use client";

import { useState, useTransition } from "react";
import type { EndpointAction } from "@aegiphora/shared";
import { runEndpointAction } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { LivePlatformShell } from "@/components/layout/live-platform-shell";
import { SectionHeader } from "@/components/sections/section-header";

export default function EndpointsPage() {
  const [lastAction, setLastAction] = useState("");
  const [activeEndpointAction, setActiveEndpointAction] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <LivePlatformShell>
      {({ snapshot }) => (
        <div className="space-y-6">
          <SectionHeader
            eyebrow="Endpoint Security"
            title="Endpoint Management"
            description="Monitor device health, investigate risk, and execute remote actions like isolate or deep scan."
          />
          {lastAction ? (
            <Card className="border border-accent/20 bg-accent/10">
              <p className="text-sm text-slate-100">{lastAction}</p>
            </Card>
          ) : null}
          <Card>
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="text-slate-500">
                  <tr>
                    <th className="pb-4 font-medium">Device</th>
                    <th className="pb-4 font-medium">Owner</th>
                    <th className="pb-4 font-medium">OS</th>
                    <th className="pb-4 font-medium">Status</th>
                    <th className="pb-4 font-medium">Risk</th>
                    <th className="pb-4 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {snapshot.endpoints.map((endpoint) => (
                    <tr key={endpoint.id}>
                      <td className="py-4 font-medium text-white">{endpoint.hostname}</td>
                      <td className="py-4 text-slate-300">{endpoint.owner}</td>
                      <td className="py-4 text-slate-300">{endpoint.os}</td>
                      <td className="py-4 text-slate-300">{endpoint.status}</td>
                      <td className="py-4 text-slate-300">{endpoint.riskScore}</td>
                      <td className="py-4">
                        <div className="flex flex-wrap gap-2">
                          <Button
                            size="sm"
                            disabled={isPending && activeEndpointAction === `${endpoint.id}:isolate`}
                            onClick={() => {
                              setActiveEndpointAction(`${endpoint.id}:isolate`);
                              startTransition(async () => {
                                const result = await runEndpointAction(endpoint.id, "isolate" satisfies EndpointAction);
                                setLastAction(`${endpoint.hostname}: ${result.action} ${result.status}`);
                                setActiveEndpointAction(null);
                              });
                            }}
                          >
                            {isPending && activeEndpointAction === `${endpoint.id}:isolate` ? "Working..." : "Isolate"}
                          </Button>
                          <Button
                            size="sm"
                            variant="secondary"
                            disabled={isPending && activeEndpointAction === `${endpoint.id}:scan`}
                            onClick={() => {
                              setActiveEndpointAction(`${endpoint.id}:scan`);
                              startTransition(async () => {
                                const result = await runEndpointAction(endpoint.id, "scan" satisfies EndpointAction);
                                setLastAction(`${endpoint.hostname}: ${result.action} ${result.status}`);
                                setActiveEndpointAction(null);
                              });
                            }}
                          >
                            {isPending && activeEndpointAction === `${endpoint.id}:scan` ? "Working..." : "Scan"}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}
    </LivePlatformShell>
  );
}
