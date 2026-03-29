import type { DashboardSnapshot } from "@aegiphora/shared";
import { Card } from "@/components/ui/card";

const colorForValue = (value: number) => {
  if (value >= 75) return "bg-accent/80 text-slate-950";
  if (value >= 50) return "bg-secondary/75 text-white";
  if (value >= 30) return "bg-primary/70 text-white";
  return "bg-white/10 text-slate-300";
};

export function UtilizationHeatmap({ data }: { data: DashboardSnapshot["advancedCharts"]["utilizationHeatmap"] }) {
  return (
    <Card>
      <p className="text-lg font-medium text-white">Utilization Heatmap</p>
      <p className="mb-6 text-sm text-slate-400">Operational pressure across compute, memory, and queue depth for deeper optimization insight.</p>
      <div className="space-y-3">
        {data.map((row) => (
          <div key={row.label} className="grid gap-3 md:grid-cols-[1.3fr,1fr,1fr,1fr]">
            <div className="rounded-2xl border border-white/5 bg-white/5 px-4 py-3 text-sm text-white">{row.label}</div>
            <div className={`rounded-2xl px-4 py-3 text-center text-sm font-medium ${colorForValue(row.cpu)}`}>CPU {row.cpu}%</div>
            <div className={`rounded-2xl px-4 py-3 text-center text-sm font-medium ${colorForValue(row.memory)}`}>Memory {row.memory}%</div>
            <div className={`rounded-2xl px-4 py-3 text-center text-sm font-medium ${colorForValue(row.queue)}`}>Queue {row.queue}%</div>
          </div>
        ))}
      </div>
    </Card>
  );
}

