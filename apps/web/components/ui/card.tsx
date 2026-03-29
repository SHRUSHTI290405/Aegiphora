import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface CardProps {
  children: ReactNode;
  className?: string;
}

export function Card({ children, className }: CardProps) {
  return <div className={cn("glass-panel min-w-0 overflow-hidden rounded-3xl p-5", className)}>{children}</div>;
}
