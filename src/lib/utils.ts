import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(date));
}

export function getHealthColor(score: number): string {
  if (score >= 75) return "text-emerald-500";
  if (score >= 50) return "text-lime-500";
  if (score >= 30) return "text-amber-500";
  return "text-rose-500";
}

export function getHealthBg(score: number): string {
  if (score >= 75) return "bg-emerald-500/15 border-emerald-500/30";
  if (score >= 50) return "bg-lime-500/15 border-lime-500/30";
  if (score >= 30) return "bg-amber-500/15 border-amber-500/30";
  return "bg-rose-500/15 border-rose-500/30";
}

export function getHealthLabel(score: number): string {
  if (score >= 75) return "Thriving";
  if (score >= 50) return "Moderate";
  if (score >= 30) return "Stressed";
  return "Critical";
}
