"use client";

import { useId } from "react";
import Link from "next/link";
import clsx from "clsx";

export function LogoMark({ className }: { className?: string }) {
  const gid = "lg" + useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <svg viewBox="0 0 64 64" className={clsx("h-8 w-8", className)} aria-hidden>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#22d3ee" />
          <stop offset="1" stopColor="#8b5cf6" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="#0b1020" />
      <circle cx="32" cy="32" r="18" fill="none" stroke={`url(#${gid})`} strokeWidth="4" />
      <ellipse cx="32" cy="32" rx="18" ry="7" fill="none" stroke={`url(#${gid})`} strokeWidth="3" opacity=".8" />
      <circle cx="32" cy="32" r="5" fill={`url(#${gid})`} />
    </svg>
  );
}

export function Logo({ href = "/", compact = false }: { href?: string; compact?: boolean }) {
  return (
    <Link href={href} className="flex items-center gap-2.5 font-semibold tracking-tight">
      <LogoMark />
      {!compact && (
        <span className="text-lg">
          Social<span className="text-gradient">Sphere</span>
        </span>
      )}
    </Link>
  );
}
