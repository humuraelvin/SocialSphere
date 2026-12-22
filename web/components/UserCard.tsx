"use client";

import Link from "next/link";
import { BadgeCheck } from "lucide-react";
import type { User } from "@/lib/types";
import { useStore } from "@/lib/store";
import { Avatar } from "./Avatar";
import { fullName } from "@/lib/util";

export function FollowButton({ user, size = "sm" }: { user: User; size?: "sm" | "md" }) {
  const { currentUser, toggleFollow } = useStore();
  if (!currentUser || currentUser.id === user.id) return null;
  const following = currentUser.following.includes(user.id);
  return (
    <button
      type="button"
      onClick={() => toggleFollow(user.id)}
      className={`btn ${following ? "btn-ghost" : "btn-primary"} ${size === "sm" ? "px-3 py-1.5 text-xs" : ""}`}
      aria-pressed={following}
    >
      {following ? "Following" : "Follow"}
    </button>
  );
}

export function UserCard({ user, subtitle }: { user: User; subtitle?: string }) {
  return (
    <div className="flex items-center gap-3">
      <Link href={`/u/${user.handle}`} className="shrink-0">
        <Avatar user={user} size="md" />
      </Link>
      <div className="min-w-0 flex-1">
        <Link href={`/u/${user.handle}`} className="flex items-center gap-1 truncate text-sm font-semibold hover:underline">
          {fullName(user)}
          {user.verified && <BadgeCheck className="h-4 w-4 shrink-0 text-accent" />}
        </Link>
        <p className="truncate text-xs text-muted">{subtitle ?? `@${user.handle}`}</p>
      </div>
      <FollowButton user={user} />
    </div>
  );
}
