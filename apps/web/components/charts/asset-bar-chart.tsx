"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { EndpointRecord } from "@aegiphora/shared";
import { Card } from "@/components/ui/card";

export function AssetBarChart({ data }: { data: EndpointRecord[] }) {
  const chartData = data.map((item) => ({ hostname: item.hostname, risk: item.riskScore }));

  return (
    <Card className="h-[360px]">
      <p className="text-lg font-medium text-white">Top Affected Assets</p>
      <p className="mb-6 text-sm text-slate-400">Endpoint exposure ranked by active risk score.</p>
      <ResponsiveContainer width="100%" height="80%">
        <BarChart data={chartData} layout="vertical" margin={{ left: 16, right: 16 }}>
          <CartesianGrid stroke="rgba(255,255,255,0.06)" horizontal={true} vertical={false} />
          <XAxis type="number" stroke="#7dd3fc" axisLine={false} tickLine={false} />
          <YAxis type="category" dataKey="hostname" stroke="#7dd3fc" axisLine={false} tickLine={false} width={90} />
          <Tooltip contentStyle={{ background: "#0F172A", border: "1px solid rgba(79,209,224,0.2)", borderRadius: 16 }} />
          <Bar dataKey="risk" fill="#1F5FA9" radius={[0, 12, 12, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
}

