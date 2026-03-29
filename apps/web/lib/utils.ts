import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-IN", {
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(date));
}

export function severityClass(severity: string) {
  switch (severity) {
    case "critical":
      return "bg-rose-500/15 text-rose-200 ring-1 ring-rose-400/30";
    case "high":
      return "bg-orange-500/15 text-orange-200 ring-1 ring-orange-400/30";
    case "medium":
      return "bg-amber-500/15 text-amber-200 ring-1 ring-amber-400/30";
    default:
      return "bg-cyan-500/15 text-cyan-200 ring-1 ring-cyan-400/30";
  }
}

