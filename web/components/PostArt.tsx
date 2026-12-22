import type { Media, MediaKind } from "@/lib/types";
import { rng } from "@/lib/util";
import clsx from "clsx";

const PALETTES: Record<MediaKind, string[]> = {
  aurora: ["#0ea5e9", "#22d3ee", "#a78bfa", "#0b1020"],
  mesh: ["#f472b6", "#fb923c", "#8b5cf6", "#1e1b4b"],
  rings: ["#34d399", "#22d3ee", "#0f172a", "#064e3b"],
  grid: ["#f59e0b", "#ef4444", "#111827", "#7c2d12"],
  waves: ["#38bdf8", "#1d4ed8", "#0b1020", "#0ea5e9"],
  sunset: ["#fb7185", "#f59e0b", "#7c3aed", "#1e1b4b"],
};

export const MEDIA_KINDS: MediaKind[] = ["aurora", "mesh", "rings", "grid", "waves", "sunset"];

/**
 * Deterministic generative artwork used in place of uploaded photos.
 * Everything is inline SVG, so no external image requests are made.
 */
export function PostArt({ media, className }: { media: Media; className?: string }) {
  const r = rng(media.seed * 7919 + media.kind.length);
  const [c1, c2, c3, c4] = PALETTES[media.kind];
  const gid = `g${media.kind}${media.seed}`;
  const shapes: React.ReactNode[] = [];

  if (media.kind === "aurora" || media.kind === "sunset") {
    for (let i = 0; i < 5; i++) {
      shapes.push(
        <ellipse
          key={i}
          cx={r() * 800}
          cy={r() * 450}
          rx={120 + r() * 260}
          ry={60 + r() * 140}
          fill={i % 2 ? c1 : c2}
          opacity={0.35 + r() * 0.35}
          transform={`rotate(${r() * 60 - 30} 400 225)`}
        />,
      );
    }
  } else if (media.kind === "mesh") {
    for (let i = 0; i < 7; i++) {
      shapes.push(
        <circle key={i} cx={r() * 800} cy={r() * 450} r={70 + r() * 200} fill={[c1, c2, c3][i % 3]} opacity={0.4 + r() * 0.3} />,
      );
    }
  } else if (media.kind === "rings") {
    const cx = 250 + r() * 300;
    const cy = 150 + r() * 150;
    for (let i = 0; i < 9; i++) {
      shapes.push(
        <circle key={i} cx={cx} cy={cy} r={30 + i * 38} fill="none" stroke={i % 2 ? c1 : c2} strokeWidth={6 + r() * 10} opacity={0.9 - i * 0.08} />,
      );
    }
  } else if (media.kind === "grid") {
    for (let x = 0; x < 10; x++) {
      for (let y = 0; y < 6; y++) {
        const v = r();
        if (v < 0.45) continue;
        shapes.push(
          <rect key={`${x}-${y}`} x={x * 80 + 6} y={y * 75 + 6} width={68} height={63} rx={12} fill={v > 0.8 ? c1 : c2} opacity={0.5 + v * 0.4} />,
        );
      }
    }
  } else if (media.kind === "waves") {
    for (let i = 0; i < 6; i++) {
      const y = 120 + i * 60;
      const a = 20 + r() * 40;
      const d = `M0 ${y} C 200 ${y - a}, 300 ${y + a}, 400 ${y} S 700 ${y - a}, 800 ${y} V450 H0 Z`;
      shapes.push(<path key={i} d={d} fill={i % 2 ? c1 : c4} opacity={0.35 + i * 0.1} />);
    }
  }

  return (
    <svg
      viewBox="0 0 800 450"
      role="img"
      aria-label={media.alt}
      className={clsx("block h-auto w-full", className)}
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={c3} />
          <stop offset="1" stopColor={c4} />
        </linearGradient>
        <filter id={`${gid}b`}>
          <feGaussianBlur stdDeviation={media.kind === "grid" || media.kind === "rings" ? 0 : 18} />
        </filter>
      </defs>
      <rect width="800" height="450" fill={`url(#${gid})`} />
      <g filter={`url(#${gid}b)`}>{shapes}</g>
    </svg>
  );
}
