"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, FileQuestion } from "lucide-react";
import { useStore } from "@/lib/store";
import { PostCard } from "@/components/PostCard";
import { EmptyState } from "@/components/EmptyState";

export default function PostPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { state } = useStore();
  const post = state.posts.find((p) => p.id === params.id);

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <button type="button" onClick={() => (window.history.length > 1 ? router.back() : router.push("/home"))} className="btn btn-ghost text-sm">
        <ArrowLeft className="h-4 w-4" /> Back
      </button>
      {post ? (
        <PostCard post={post} expanded />
      ) : (
        <EmptyState
          icon={FileQuestion}
          title="Post not found"
          text="It may have been deleted, or the link is from another browser's demo data."
          action={<Link href="/home" className="btn btn-primary">Go to feed</Link>}
        />
      )}
    </div>
  );
}
