import type { InsightRecord } from "@aegiphora/shared";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { severityClass } from "@/lib/utils";

export function InsightFeed({ insights }: { insights: InsightRecord[] }) {
  return (
    <Card>
      <p className="text-lg font-medium text-white">Deep Insights Feed</p>
      <p className="mb-5 text-sm text-slate-400">Cross-functional research generated from security, operational, and financial signals.</p>
      <div className="space-y-4">
        {insights.map((insight) => (
          <div key={insight.id} className="rounded-2xl border border-white/5 bg-white/5 p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-medium text-white">{insight.title}</p>
                <p className="mt-2 text-sm text-slate-300">{insight.summary}</p>
                <p className="mt-2 text-xs uppercase tracking-[0.24em] text-slate-500">{insight.category}</p>
              </div>
              <Badge className={severityClass(insight.severity === "info" ? "low" : insight.severity)}>{insight.severity}</Badge>
            </div>
            <p className="mt-3 text-sm text-accent">{insight.impact}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}

