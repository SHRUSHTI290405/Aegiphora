"use client";

import Link from "next/link";
import type { Route } from "next";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const items: Array<{ href: Route; label: string }> = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/incidents", label: "Incidents" },
  { href: "/endpoints", label: "Endpoints" },
  { href: "/network", label: "Network" },
  { href: "/identity", label: "Identity" },
  { href: "/threat-intel", label: "Intel" },
  { href: "/reports", label: "Reports" },
  { href: "/assistant", label: "AI" },
  { href: "/database", label: "Data" },
  { href: "/spend-intelligence", label: "Spend" },
  { href: "/sla-monitoring", label: "SLA" },
  { href: "/resource-optimization", label: "Resources" },
  { href: "/financial-operations", label: "FinOps" }
];

export function MobileNav() {
  const pathname = usePathname();

  return (
    <div className="mb-6 flex gap-2 overflow-x-auto lg:hidden">
      {items.map((item) => {
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "whitespace-nowrap rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-300",
              active && "border-glow/40 bg-accent/10 text-white"
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </div>
  );
}
