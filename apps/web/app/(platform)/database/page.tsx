"use client";

import { DatabaseConnector } from "@/components/sections/database-connector";
import { SectionHeader } from "@/components/sections/section-header";
import { LivePlatformShell } from "@/components/layout/live-platform-shell";

export default function DatabasePage() {
  return (
    <LivePlatformShell>
      {() => (
        <div className="space-y-6">
          <SectionHeader
            eyebrow="Database Operations"
            title="Connect Your Database and System"
            description="Securely connect operational databases, enumerate tables, and let Aegiphora generate analysis from the live schema and records."
          />
          <DatabaseConnector />
        </div>
      )}
    </LivePlatformShell>
  );
}

