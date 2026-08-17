"use client";

import { Button } from "@/components/ui/button";

export function MapFilters({
  value,
  onChange,
}: {
  value: "24h" | "7d" | "30d" | "all";
  onChange: (v: "24h" | "7d" | "30d" | "all") => void;
}) {
  const options: { id: "24h" | "7d" | "30d" | "all"; label: string }[] = [
    { id: "24h", label: "24h" },
    { id: "7d", label: "7d" },
    { id: "30d", label: "30d" },
    { id: "all", label: "All" },
  ];

  return (
    <div
      className="flex gap-1 rounded-xl bg-emerald-950/60 p-1"
      role="group"
      aria-label="Time filter"
    >
      {options.map((opt) => (
        <Button
          key={opt.id}
          type="button"
          size="sm"
          variant={value === opt.id ? "default" : "ghost"}
          className="flex-1"
          onClick={() => onChange(opt.id)}
        >
          {opt.label}
        </Button>
      ))}
    </div>
  );
}
