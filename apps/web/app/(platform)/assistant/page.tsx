"use client";

import { AssistantPanel } from "@/components/sections/assistant-panel";
import { Card } from "@/components/ui/card";
import { LivePlatformShell } from "@/components/layout/live-platform-shell";
import { SectionHeader } from "@/components/sections/section-header";

export default function AssistantPage() {
  return (
    <LivePlatformShell>
      {({ snapshot }) => (
        <div className="space-y-6">
          <SectionHeader
            eyebrow="AI Assist"
            title="Reason Over the Security Graph"
            description="Use natural language to explain incidents, compare risk, and propose remediation across the full Aegiphora platform."
          />
          <div className="grid gap-6 xl:grid-cols-[1.25fr,1fr]">
            <AssistantPanel />
            <Card>
              <p className="text-lg font-medium text-white">Suggested Questions</p>
              <div className="mt-4 space-y-3 text-sm text-slate-300">
                <p>Explain this incident.</p>
                <p>Show risk last 7 days.</p>
                <p>What assets are most affected?</p>
                <p>Which user is most likely compromised?</p>
              </div>
              <div className="mt-6 rounded-2xl border border-accent/20 bg-accent/10 p-4">
                <p className="text-xs uppercase tracking-[0.3em] text-accent">Latest Platform Summary</p>
                <p className="mt-2 text-sm text-slate-200">{snapshot.executiveSummary}</p>
              </div>
            </Card>
          </div>
        </div>
      )}
    </LivePlatformShell>
  );
}

