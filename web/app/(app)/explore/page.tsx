"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Hash, Search, SearchX } from "lucide-react";
import clsx from "clsx";
import { useStore } from "@/lib/store";
import { PostCard } from "@/components/PostCard";
import { UserCard } from "@/components/UserCard";
import { EmptyState, PageTitle } from "@/components/EmptyState";
import { useTrending } from "@/components/RightRail";
import { extractHashtags, fullName } from "@/lib/util";

type Tab = "top" | "people" | "posts";

function ExploreInner() {
  const params = useSearchParams();
  const router = useRouter();
  const { state, currentUser } = useStore();
  const trending = useTrending(8);
  const [q, setQ] = useState(params.get("q") ?? "");
  const [tab, setTab] = useState<Tab>("top");

  useEffect(() => {
    setQ(params.get("q") ?? "");
  }, [params]);

  const query = q.trim().toLowerCase();

  const people = useMemo(() => {
    const list = state.users.filter((u) => u.id !== currentUser?.id);
    if (!query) return list.sort((a, b) => b.following.length - a.following.length);
    return list.filter((u) => [fullName(u), u.handle, u.bio, u.location, u.occupation].join(" ").toLowerCase().includes(query.replace(/^@/, "")));
  }, [state.users, query, currentUser]);

  const posts = useMemo(() => {
    const sorted = [...state.posts].sort((a, b) => b.likes.length - a.likes.length);
    if (!query) return sorted;
    if (query.startsWith("#")) return sorted.filter((p) => extractHashtags(p.text).includes(query));
    return sorted.filter((p) => p.text.toLowerCase().includes(query));
  }, [state.posts, query]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    router.replace(q.trim() ? `/explore?q=${encodeURIComponent(q.trim())}` : "/explore");
  };

  const nothing = query && people.length === 0 && posts.length === 0;

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <PageTitle title="Explore" subtitle="Search people, posts and hashtags" />

      <form onSubmit={submit} className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-muted" />
        <input
          className="input rounded-full py-3 pl-11"
          placeholder="Search Social Sphere"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label="Search"
        />
      </form>

      {!query && (
        <section className="card p-4">
          <h2 className="text-sm font-semibold">Trending hashtags</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {trending.map((t) => (
              <Link key={t.tag} href={`/explore?q=${encodeURIComponent(t.tag)}`} className="btn btn-soft px-3 py-1.5 text-sm">
                <Hash className="h-3.5 w-3.5 text-accent" /> {t.tag.slice(1)} <span className="text-xs text-muted">{t.posts}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <div className="flex gap-1 rounded-full bg-surface p-1 text-sm font-medium" role="tablist">
        {(
          [
            ["top", "Top"],
            ["people", "People"],
            ["posts", "Posts"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            role="tab"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={clsx("flex-1 rounded-full px-4 py-1.5 transition", tab === key ? "bg-surface-2 text-text shadow" : "text-muted hover:text-text")}
          >
            {label}
          </button>
        ))}
      </div>

      {nothing ? (
        <EmptyState icon={SearchX} title={`No results for "${q}"`} text="Try a different name, keyword or hashtag." />
      ) : (
        <>
          {(tab === "top" || tab === "people") && people.length > 0 && (
            <section className="card p-4">
              <h2 className="text-sm font-semibold">People</h2>
              <ul className="mt-3 space-y-3.5">
                {(tab === "top" ? people.slice(0, 3) : people).map((u) => (
                  <li key={u.id}>
                    <UserCard user={u} subtitle={`@${u.handle} · ${u.occupation || u.location}`} />
                  </li>
                ))}
              </ul>
              {tab === "top" && people.length > 3 && (
                <button type="button" onClick={() => setTab("people")} className="mt-3 text-sm text-accent hover:underline">
                  Show all {people.length} people
                </button>
              )}
            </section>
          )}
          {(tab === "top" || tab === "posts") && (
            <div className="space-y-4">
              {(tab === "top" ? posts.slice(0, 8) : posts).map((p) => (
                <PostCard key={p.id} post={p} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function ExplorePage() {
  return (
    <Suspense fallback={<div className="skeleton mx-auto h-40 max-w-2xl" />}>
      <ExploreInner />
    </Suspense>
  );
}
