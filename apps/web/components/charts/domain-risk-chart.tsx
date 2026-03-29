"use client";

import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { DashboardSnapshot } from "@aegiphora/shared";
import { Card } from "@/components/ui/card";

export function DomainRiskChart({ data }: { data: DashboardSnapshot["advancedCharts"]["riskByDomain"] }) {
  return (
    <Card className="h-[380px]">
      <p className="text-lg font-medium text-white">Cross-Domain Risk Correlation</p>
      <p className="mb-6 text-sm text-slate-400">Security, spend, and operational pressure scored across major business domains.</p>
      <ResponsiveContainer width="100%" height="82%">
        <BarChart data={data}>
          <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
          <XAxis dataKey="domain" stroke="#7dd3fc" tickLine={false} axisLine={false} />
          <YAxis stroke="#7dd3fc" tickLine={false} axisLine={false} />
          <Tooltip contentStyle={{ background: "#0F172A", border: "1px solid rgba(79,209,224,0.2)", borderRadius: 16 }} />
          <Legend />
          <Bar dataKey="security" stackId="a" fill="#19B5C8" radius={[8, 8, 0, 0]} />
          <Bar dataKey="spend" stackId="a" fill="#1F5FA9" radius={[8, 8, 0, 0]} />
          <Bar dataKey="operational" stackId="a" fill="#0B2A4A" radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
}

