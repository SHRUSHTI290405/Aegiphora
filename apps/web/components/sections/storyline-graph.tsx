import type { IncidentRecord } from "@aegiphora/shared";
import { Card } from "@/components/ui/card";

export function StorylineGraph({ incident }: { incident: IncidentRecord }) {
  const nodes = incident.storyline.nodes;
  const edges = incident.storyline.edges;

  return (
    <Card className="overflow-hidden">
      <p className="text-lg font-medium text-white">Storyline Visualization</p>
      <p className="mb-6 text-sm text-slate-400">Correlated entities and relationships across identity, endpoint, and network activity.</p>
      <div className="relative h-[320px] rounded-3xl border border-white/5 bg-slate-950/40">
        <svg viewBox="0 0 760 320" className="h-full w-full">
          {edges.map((edge, index) => {
            const sourceIndex = nodes.findIndex((node) => node.id === edge.source);
            const targetIndex = nodes.findIndex((node) => node.id === edge.target);
            const x1 = 100 + sourceIndex * 150;
            const y1 = 70 + (sourceIndex % 2) * 120;
            const x2 = 100 + targetIndex * 150;
            const y2 = 70 + (targetIndex % 2) * 120;

            return (
              <g key={`${edge.source}-${edge.target}-${index}`}>
                <path d={`M ${x1} ${y1} C ${(x1 + x2) / 2} ${y1}, ${(x1 + x2) / 2} ${y2}, ${x2} ${y2}`} stroke="rgba(79, 209, 224, 0.35)" strokeWidth="2" fill="none" />
                <text x={(x1 + x2) / 2} y={(y1 + y2) / 2 - 12} fill="#7dd3fc" fontSize="10" textAnchor="middle">
                  {edge.relation}
                </text>
              </g>
            );
          })}

          {nodes.map((node, index) => {
            const x = 100 + index * 150;
            const y = 70 + (index % 2) * 120;
            return (
              <g key={node.id}>
                <circle cx={x} cy={y} r="30" fill="rgba(31,95,169,0.35)" stroke="rgba(79,209,224,0.7)" strokeWidth="2" />
                <text x={x} y={y - 4} fill="#ffffff" fontSize="11" textAnchor="middle">
                  {node.label}
                </text>
                <text x={x} y={y + 13} fill="#7dd3fc" fontSize="9" textAnchor="middle">
                  Risk {node.risk}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </Card>
  );
}

