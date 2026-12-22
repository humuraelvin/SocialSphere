"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Users } from "lucide-react";
import clsx from "clsx";
import { useStore } from "@/lib/store";
import { Composer } from "@/components/Composer";
import { PostCard } from "@/components/PostCard";
import { EmptyState } from "@/components/EmptyState";

type Tab = "foryou" | "following";

export default function HomePage() {
  const { state, currentUser } = useStore();
  const [tab, setTab] = useState<Tab>("foryou");

  const posts = useMemo(() => {
    const sorted = [...state.posts].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    if (tab === "foryou" || !currentUser) return sorted;
    return sorted.filter((p) => p.userId === currentUser.id || currentUser.following.includes(p.userId));
  }, [state.posts, tab, currentUser]);

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Home</h1>
        <div className="flex rounded-full bg-surface p-1 text-sm font-medium" role="tablist" aria-label="Feed">
          {(
            [
              ["foryou", "For you"],
              ["following", "Following"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              role="tab"
              aria-selected={tab === key}
              onClick={() => setTab(key)}
              className={clsx("rounded-full px-4 py-1.5 transition", tab === key ? "bg-surface-2 text-text shadow" : "text-muted hover:text-text")}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <Composer />

      {posts.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Your timeline is quiet"
          text="Follow a few people and their posts will show up here."
          action={<Link href="/explore" className="btn btn-primary">Find people</Link>}
        />
      ) : (
        <div className="space-y-4">
          {posts.map((p) => (
            <PostCard key={p.id} post={p} />
          ))}
        </div>
      )}
    </div>
  );
}
