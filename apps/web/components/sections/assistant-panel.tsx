"use client";

import { useState, useTransition } from "react";
import type { AssistantMessage } from "@aegiphora/shared";
import { Bot, SendHorizonal } from "lucide-react";
import { askAssistant } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const presets = ["Explain this incident", "Show risk last 7 days", "Suggest remediation for lateral movement"];

export function AssistantPanel() {
  const [messages, setMessages] = useState<AssistantMessage[]>([
    {
      id: "assistant-1",
      role: "assistant",
      text: "I can explain incidents, summarize the last 7 days of risk, and suggest remediation playbooks grounded in Aegiphora telemetry.",
      createdAt: new Date().toISOString()
    }
  ]);
  const [prompt, setPrompt] = useState("");
  const [isPending, startTransition] = useTransition();

  const submitPrompt = (value: string) => {
    if (!value.trim()) {
      return;
    }

    const userMessage: AssistantMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      text: value,
      createdAt: new Date().toISOString()
    };

    setMessages((current) => [...current, userMessage]);
    setPrompt("");

    startTransition(async () => {
      const response = await askAssistant(value, [...messages, userMessage]);
      setMessages((current) => [
        ...current,
        {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          text: response.answer,
          createdAt: new Date().toISOString()
        }
      ]);
    });
  };

  return (
    <Card className="flex h-full flex-col">
      <div className="mb-5 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent/20 text-accent">
          <Bot className="h-5 w-5" />
        </div>
        <div>
          <p className="text-lg font-medium text-white">AI Assist Panel</p>
          <p className="text-sm text-slate-400">Natural language reasoning over incidents, risk, and remediation.</p>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {presets.map((preset) => (
          <button
            key={preset}
            onClick={() => submitPrompt(preset)}
            className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-300 transition hover:border-glow/40 hover:text-white"
          >
            {preset}
          </button>
        ))}
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto pr-1">
        {messages.map((message) => (
          <div
            key={message.id}
            className={message.role === "assistant" ? "rounded-2xl border border-accent/20 bg-accent/10 p-4" : "ml-auto max-w-[90%] rounded-2xl border border-white/10 bg-white/5 p-4"}
          >
            <p className="text-sm text-slate-100">{message.text}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 flex gap-3">
        <Input
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              submitPrompt(prompt);
            }
          }}
          placeholder="Ask Aegiphora to explain, compare, or recommend..."
        />
        <Button onClick={() => submitPrompt(prompt)} disabled={isPending}>
          <SendHorizonal className="mr-2 h-4 w-4" />
          {isPending ? "Thinking" : "Send"}
        </Button>
      </div>
    </Card>
  );
}

