"use client";

import Image from "next/image";
import Link from "next/link";
import type { Route } from "next";
import type { ComponentType } from "react";
import { usePathname } from "next/navigation";
import { Activity, Bot, Clock3, Cpu, Database, FileText, Globe, LayoutDashboard, Landmark, Shield, Target, UserCog, Wallet } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems: Array<{ href: Route; label: string; icon: ComponentType<{ className?: string }> }> = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/incidents", label: "Incidents", icon: Shield },
  { href: "/endpoints", label: "Endpoints", icon: Activity },
  { href: "/network", label: "Network", icon: Globe },
  { href: "/identity", label: "Identity", icon: UserCog },
  { href: "/threat-intel", label: "Threat Intel", icon: Target },
  { href: "/reports", label: "Reports", icon: FileText },
  { href: "/assistant", label: "AI Assist", icon: Bot },
  { href: "/database", label: "Data Connect", icon: Database },
  { href: "/spend-intelligence", label: "Spend Intel", icon: Wallet },
  { href: "/sla-monitoring", label: "SLA Monitor", icon: Clock3 },
  { href: "/resource-optimization", label: "Resource Ops", icon: Cpu },
  { href: "/financial-operations", label: "FinOps AI", icon: Landmark }
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="glass-panel scroll-panel sidebar-scroll fixed bottom-6 left-6 top-6 hidden w-72 overflow-y-auto rounded-[28px] p-5 lg:flex lg:flex-col">
      <div className="mb-10 rounded-[30px] border border-white/8 bg-gradient-to-r from-white/[0.055] via-accent/[0.045] to-transparent p-4">
        <div className="flex flex-col items-start gap-4">
          <div className="flex h-[4.65rem] w-[4.65rem] shrink-0 items-center justify-center rounded-[28px] border border-accent/30 bg-gradient-to-br from-[#103865] via-[#0d1b35] to-[#08101f] shadow-[0_0_34px_rgba(79,209,224,0.34)]">
            <Image
              src="/aegiphora-logo.png"
              alt="Aegiphora logo"
              width={68}
              height={68}
              className="h-[4rem] w-[4rem] object-contain saturate-150 brightness-110 drop-shadow-[0_0_22px_rgba(79,209,224,0.42)]"
            />
          </div>
          <div className="min-w-0">
            <p className="bg-gradient-to-r from-white via-sky-100 to-cyan-200 bg-clip-text text-[1.55rem] font-semibold leading-tight tracking-[-0.02em] text-transparent">
              Aegiphora
            </p>
            <p className="mt-2 text-[0.72rem] font-medium uppercase leading-5 tracking-[0.28em] text-slate-300">
              Autonomous Defense
            </p>
          </div>
        </div>
      </div>

      <nav className="space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group flex items-center gap-3 rounded-2xl px-4 py-3 text-sm text-slate-300 transition-all duration-300 hover:bg-white/5 hover:text-white",
                active && "bg-white/8 text-white neon-ring"
              )}
            >
              <Icon className={cn("h-4 w-4 transition-transform duration-300 group-hover:scale-110", active && "text-glow")} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto rounded-3xl border border-accent/20 bg-accent/10 p-4">
        <p className="text-xs uppercase tracking-[0.35em] text-accent">SOAR Ready</p>
        <p className="mt-2 text-sm text-slate-200">Autonomous response playbooks are standing by for the highest-risk incidents.</p>
      </div>
    </aside>
  );
}
