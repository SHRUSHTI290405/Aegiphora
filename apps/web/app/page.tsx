import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function LandingPage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-background">
      <div className="absolute inset-0 grid-background opacity-40" />
      <div className="absolute left-1/2 top-0 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-accent/20 blur-[120px]" />
      <div className="relative mx-auto flex min-h-screen max-w-7xl flex-col justify-center px-6 py-24">
        <div className="glass-panel max-w-4xl rounded-[36px] p-8 md:p-12">
          <div className="mb-8 flex items-center gap-5">
            <div className="flex h-24 w-24 items-center justify-center rounded-[32px] border border-accent/20 bg-gradient-to-br from-[#0c2e57] via-[#0d1b35] to-[#08101f] shadow-glow">
              <Image src="/aegiphora-logo.png" alt="Aegiphora logo" width={80} height={80} className="h-[4.75rem] w-[4.75rem] object-contain saturate-150 brightness-110 drop-shadow-[0_0_24px_rgba(79,209,224,0.35)]" />
            </div>
            <div className="text-sm uppercase tracking-[0.34em] text-slate-400">Official Identity</div>
          </div>
          <div className="mb-8 inline-flex items-center gap-3 rounded-full border border-accent/20 bg-accent/10 px-4 py-2 text-sm text-accent">
            <Shield className="h-4 w-4" />
            AI-powered autonomous cyber defense platform
          </div>
          <h1 className="max-w-4xl text-5xl font-semibold leading-tight text-white md:text-7xl">
            Aegiphora
            <span className="block text-gradient">The Future of Autonomous Cyber Defense</span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-slate-300">
            Endpoint security, network intelligence, identity protection, threat intelligence, GenAI reasoning, and SOAR automation in one production-grade SaaS architecture.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link href="/dashboard">
              <Button size="lg">
                Launch Command Center
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link href="/assistant">
              <Button variant="secondary" size="lg">
                Open AI Assist
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
