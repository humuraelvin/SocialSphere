import type { User } from "@/lib/types";
import { fullName, initials } from "@/lib/util";
import clsx from "clsx";

const SIZES = {
  xs: "h-7 w-7 text-[10px]",
  sm: "h-9 w-9 text-xs",
  md: "h-11 w-11 text-sm",
  lg: "h-16 w-16 text-lg",
  xl: "h-24 w-24 text-2xl",
};

export function avatarGradient(hue: number) {
  return `linear-gradient(135deg, hsl(${hue} 85% 60%), hsl(${(hue + 50) % 360} 80% 45%))`;
}

export function Avatar({ user, size = "md", className }: { user: User; size?: keyof typeof SIZES; className?: string }) {
  return (
    <span
      className={clsx("inline-flex shrink-0 items-center justify-center rounded-full font-bold text-white shadow-inner select-none", SIZES[size], className)}
      style={{ background: avatarGradient(user.hue) }}
      aria-label={fullName(user)}
      role="img"
    >
      {initials(user)}
    </span>
  );
}
