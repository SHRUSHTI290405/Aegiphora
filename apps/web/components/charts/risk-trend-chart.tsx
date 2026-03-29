"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { RiskTrendPoint } from "@aegiphora/shared";
import { Card } from "@/components/ui/card";

export function RiskTrendChart({ data }: { data: RiskTrendPoint[] }) {
  return (
    <Card className="h-[360px]">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <p className="text-lg font-medium text-white">Threat Trend</p>
          <p className="text-sm text-slate-400">Risk trajectory and incident volume over the last 7 days.</p>
        </div>
      </div>
      <ResponsiveContainer width="100%" height="85%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="riskFill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#4FD1E0" stopOpacity={0.45} />
              <stop offset="100%" stopColor="#4FD1E0" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
          <XAxis dataKey="day" stroke="#7dd3fc" tickLine={false} axisLine={false} />
          <YAxis stroke="#7dd3fc" tickLine={false} axisLine={false} />
          <Tooltip contentStyle={{ background: "#0F172A", border: "1px solid rgba(79,209,224,0.2)", borderRadius: 16 }} />
          <Area type="monotone" dataKey="risk" stroke="#4FD1E0" fill="url(#riskFill)" strokeWidth={3} />
        </AreaChart>
      </ResponsiveContainer>
    </Card>
  );
}

