import type { DashboardSnapshot } from "@aegiphora/shared";
import { Card } from "@/components/ui/card";

function projectPoint(lat: number, lng: number) {
  const x = ((lng + 180) / 360) * 760;
  const y = ((90 - lat) / 180) * 320;
  return { x, y };
}

export function NetworkMap({ network }: { network: DashboardSnapshot["network"] }) {
  const nodeById = Object.fromEntries(network.nodes.map((node) => [node.id, node]));

  return (
    <Card>
      <p className="text-lg font-medium text-white">Interactive Network Intelligence</p>
      <p className="mb-6 text-sm text-slate-400">Topology links plus a global activity heatmap for suspicious login and traffic patterns.</p>
      <div className="grid gap-6 xl:grid-cols-[2fr,1fr]">
        <div className="relative h-[360px] rounded-3xl border border-white/5 bg-slate-950/50">
          <svg viewBox="0 0 760 360" className="h-full w-full">
            <g opacity="0.18" fill="rgba(79,209,224,0.35)">
              <path d="M64 106l72-24 88 12 34 30-26 27-91 7-59-19z" />
              <path d="M276 96l56-18 84 12 42 44-51 25-73-14-39-15z" />
              <path d="M426 120l88-16 72 18 42 28-19 38-61 8-82-14-29-24z" />
              <path d="M576 230l48-9 69 16 22 26-24 35-67 8-52-24z" />
              <path d="M211 219l52 11 20 36-18 26-44 5-26-21 4-33z" />
            </g>
            {network.edges.map((edge, index) => {
              const sourceIndex = network.nodes.findIndex((node) => node.id === edge.source);
              const targetIndex = network.nodes.findIndex((node) => node.id === edge.target);
              const positions = [
                { x: 110, y: 120 },
                { x: 310, y: 80 },
                { x: 500, y: 180 },
                { x: 650, y: 90 }
              ];
              const source = positions[sourceIndex];
              const target = positions[targetIndex];

              return (
                <g key={`${edge.source}-${edge.target}-${index}`}>
                  <path
                    d={`M ${source.x} ${source.y} C ${(source.x + target.x) / 2} ${source.y - 40}, ${(source.x + target.x) / 2} ${target.y + 40}, ${target.x} ${target.y}`}
                    stroke={edge.anomalyScore > 80 ? "rgba(251, 113, 133, 0.8)" : "rgba(79, 209, 224, 0.5)"}
                    strokeWidth={2 + edge.anomalyScore / 30}
                    fill="none"
                  />
                </g>
              );
            })}
            {network.geoHeatPoints.map((point) => {
              const { x, y } = projectPoint(point.lat, point.lng);
              const radius = 10 + point.intensity / 12;
              return (
                <g key={point.id}>
                  <circle cx={x} cy={y} r={radius} fill="rgba(251,113,133,0.16)" />
                  <circle cx={x} cy={y} r={radius / 1.9} fill="rgba(79,209,224,0.22)" />
                  <circle cx={x} cy={y} r={3 + point.intensity / 25} fill="rgba(79,209,224,0.95)" />
                </g>
              );
            })}
            {network.nodes.map((node, index) => {
              const positions = [
                { x: 110, y: 120 },
                { x: 310, y: 80 },
                { x: 500, y: 180 },
                { x: 650, y: 90 }
              ];
              const { x, y } = positions[index];
              return (
                <g key={node.id}>
                  <circle cx={x} cy={y} r={26 + node.score / 12} fill="rgba(11,42,74,0.7)" stroke="rgba(79,209,224,0.7)" strokeWidth="2" />
                  <text x={x} y={y - 2} textAnchor="middle" fontSize="11" fill="#ffffff">
                    {node.label}
                  </text>
                  <text x={x} y={y + 14} textAnchor="middle" fontSize="10" fill="#7dd3fc">
                    {node.zone.toUpperCase()}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
        <div className="space-y-3">
          {network.geoHeatPoints.slice(0, 4).map((point) => (
            <div key={point.id} className="rounded-2xl border border-rose-400/20 bg-rose-500/10 p-4">
              <p className="text-sm font-medium text-white">{point.label}</p>
              <p className="mt-1 text-xs text-slate-300">{point.detail}</p>
              <p className="mt-2 text-xs uppercase tracking-[0.22em] text-rose-200">Heat {point.intensity}</p>
            </div>
          ))}
          {network.edges.map((edge) => (
            <div key={`${edge.source}-${edge.target}`} className="rounded-2xl border border-white/5 bg-white/5 p-4">
              <p className="text-sm font-medium text-white">{nodeById[edge.source]?.label} to {nodeById[edge.target]?.label}</p>
              <p className="mt-1 text-xs text-slate-400">Volume {edge.volume} MB / anomaly {edge.anomalyScore}%</p>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
