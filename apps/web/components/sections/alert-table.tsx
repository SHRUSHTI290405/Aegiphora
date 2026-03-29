import Link from "next/link";
import type { AlertRecord } from "@aegiphora/shared";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatDate, severityClass } from "@/lib/utils";

export function AlertTable({ alerts }: { alerts: AlertRecord[] }) {
  return (
    <Card className="overflow-hidden">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <p className="text-lg font-medium text-white">Alerts Summary</p>
          <p className="text-sm text-slate-400">Prioritized detections with immediate drill-down access.</p>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead className="text-slate-500">
            <tr>
              <th className="pb-4 font-medium">Alert</th>
              <th className="pb-4 font-medium">Severity</th>
              <th className="pb-4 font-medium">Asset</th>
              <th className="pb-4 font-medium">Owner</th>
              <th className="pb-4 font-medium">Created</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {alerts.map((alert) => (
              <tr key={alert.id} className="transition hover:bg-white/5">
                <td className="py-4">
                  <Link href={alert.id.startsWith("INC-") ? `/incidents/${alert.id}` : "/incidents"} className="block">
                    <p className="font-medium text-white">{alert.title}</p>
                    <p className="mt-1 text-xs text-slate-400">{alert.summary}</p>
                  </Link>
                </td>
                <td className="py-4">
                  <Badge className={severityClass(alert.severity)}>{alert.severity}</Badge>
                </td>
                <td className="py-4 text-slate-300">{alert.asset}</td>
                <td className="py-4 text-slate-300">{alert.owner}</td>
                <td className="py-4 text-slate-400">{formatDate(alert.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

