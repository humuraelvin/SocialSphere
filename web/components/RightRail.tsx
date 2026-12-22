"use client";

import { useMemo } from "react";
import Link from "next/link";
import { Hash, TrendingUp } from "lucide-react";
import { useStore } from "@/lib/store";
import { UserCard } from "./UserCard";
import { extractHashtags } from "@/lib/util";

export function useTrending(limit = 5) {
  const { state } = useStore();
  return useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of state.posts) {
      for (const tag of new Set(extractHashtags(p.text))) {
        counts.set(tag, (counts.get(tag) ?? 0) + 1 + p.likes.length * 0.2);
      }
    }
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([tag]) => ({ tag, posts: state.posts.filter((p) => extractHashtags(p.text).includes(tag)).length }));
  }, [state.posts, limit]);
}

export function useSuggestions(limit = 4) {
  const { state, currentUser } = useStore();
  return useMemo(() => {
    if (!currentUser) return [];
    return state.users
      .filter((u) => u.id !== currentUser.id && !currentUser.following.includes(u.id))
      .map((u) => ({ u, mutual: u.following.filter((id) => currentUser.following.includes(id)).length + (u.following.includes(currentUser.id) ? 2 : 0) }))
      .sort((a, b) => b.mutual - a.mutual)
      .slice(0, limit)
      .map((x) => x.u);
  }, [state.users, currentUser, limit]);
}

export function RightRail() {
  const trending = useTrending();
  const suggestions = useSuggestions();

  return (
    <div className="space-y-5">
      <section className="card p-4">
        <h2 className="flex items-center gap-2 text-sm font-semibold">
          <TrendingUp className="h-4 w-4 text-accent" /> Trending now
        </h2>
        <ul className="mt-3 space-y-2.5">
          {trending.map((t, i) => (
            <li key={t.tag}>
              <Link href={`/explore?q=${encodeURIComponent(t.tag)}`} className="group flex items-center gap-3">
                <span className="w-4 text-xs font-mono text-muted">{i + 1}</span>
                <span className="flex-1">
                  <span className="block text-sm font-medium group-hover:text-accent">{t.tag}</span>
                  <span className="block text-xs text-muted">{t.posts} {t.posts === 1 ? "post" : "posts"}</span>
                </span>
                <Hash className="h-4 w-4 text-muted" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="card p-4">
        <h2 className="text-sm font-semibold">Who to follow</h2>
        {suggestions.length === 0 ? (
          <p className="mt-3 text-sm text-muted">You follow everyone here. Nice.</p>
        ) : (
          <ul className="mt-3 space-y-3.5">
            {suggestions.map((u) => (
              <li key={u.id}>
                <UserCard user={u} subtitle={u.occupation || `@${u.handle}`} />
              </li>
            ))}
          </ul>
        )}
        <Link href="/explore" className="mt-3 block text-sm text-accent hover:underline">
          Show more
        </Link>
      </section>

      <p className="px-1 text-xs text-muted">Social Sphere demo · Built with Next.js and TypeScript</p>
    </div>
  );
}
