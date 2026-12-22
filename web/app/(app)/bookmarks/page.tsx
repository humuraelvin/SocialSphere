"use client";

import Link from "next/link";
import { Bookmark } from "lucide-react";
import { useStore } from "@/lib/store";
import { PostCard } from "@/components/PostCard";
import { EmptyState, PageTitle } from "@/components/EmptyState";

export default function BookmarksPage() {
  const { state } = useStore();
  const posts = state.bookmarks.map((id) => state.posts.find((p) => p.id === id)).filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <PageTitle title="Bookmarks" subtitle={`${posts.length} saved ${posts.length === 1 ? "post" : "posts"}`} />
      {posts.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="No bookmarks yet"
          text="Tap the bookmark icon on any post to save it here for later."
          action={<Link href="/home" className="btn btn-primary">Back to feed</Link>}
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
