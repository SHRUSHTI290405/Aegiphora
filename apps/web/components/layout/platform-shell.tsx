"use client";

import { motion } from "framer-motion";
import { MobileNav } from "./mobile-nav";
import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";

export function PlatformShell({
  children,
  connected,
  alertCount,
  criticalCount
}: {
  children: React.ReactNode;
  connected: boolean;
  alertCount: number;
  criticalCount: number;
}) {
  return (
    <div className="h-screen overflow-hidden grid-background">
      <div className="mx-auto flex h-full max-w-[1720px] gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <Sidebar />
        <main className="min-w-0 flex-1 overflow-hidden lg:ml-[296px]">
          <div className="scroll-panel h-full overflow-y-auto pr-1">
            <Topbar connected={connected} alertCount={alertCount} criticalCount={criticalCount} />
            <MobileNav />
            <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
              {children}
            </motion.div>
          </div>
        </main>
      </div>
    </div>
  );
}
