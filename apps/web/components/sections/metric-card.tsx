import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import type { MetricCard } from "@aegiphora/shared";
import { Card } from "@/components/ui/card";

export function MetricCardTile({ card }: { card: MetricCard }) {
  const TrendIcon = card.trend === "up" ? ArrowUpRight : ArrowDownRight;
  const trendClass = card.trend === "up" ? "text-emerald-300" : "text-rose-300";

  return (
    <Card className="relative overflow-hidden">
      <div className="absolute inset-x-0 top-0 h-px animate-pulseLine bg-gradient-to-r from-transparent via-glow to-transparent" />
      <p className="text-sm text-slate-400">{card.label}</p>
      <div className="mt-4 flex items-end justify-between">
        <div>
          <p className="text-3xl font-semibold text-white">{card.value}</p>
          <p className={`mt-2 inline-flex items-center gap-1 text-sm ${trendClass}`}>
            <TrendIcon className="h-4 w-4" />
            {card.delta}
          </p>
        </div>
      </div>
    </Card>
  );
}

