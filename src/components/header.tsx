"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Leaf, Map, Info, Camera } from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "Scan", icon: Camera },
  { href: "/map", label: "Map", icon: Map },
  { href: "/about", label: "About", icon: Info },
];

export function Header() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-emerald-800/40 bg-emerald-950/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-lg items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight text-emerald-100">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-600/30 text-emerald-300">
            <Leaf className="h-4 w-4" />
          </span>
          <span>MossMap</span>
        </Link>

        <nav className="flex items-center gap-1" aria-label="Main">
          {links.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || (href !== "/" && pathname.startsWith(href));
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-emerald-700/40 text-emerald-100"
                    : "text-emerald-300/70 hover:bg-emerald-900/50 hover:text-emerald-100"
                )}
              >
                <Icon className="h-4 w-4" aria-hidden />
                <span className="hidden sm:inline">{label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
