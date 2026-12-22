"use client";

import { useState } from "react";
import Link from "next/link";
import { formatDistanceToNowStrict } from "date-fns";
import { BadgeCheck, Bookmark, Heart, Link2, MapPin, MessageCircle, Trash2 } from "lucide-react";
import clsx from "clsx";
import type { Post } from "@/lib/types";
import { useStore } from "@/lib/store";
import { useToast } from "./Toast";
import { Avatar } from "./Avatar";
import { PostArt } from "./PostArt";
import { fullName } from "@/lib/util";

export function RichText({ text }: { text: string }) {
  const parts = text.split(/(#[\p{L}\p{N}_]+)/gu);
  return (
    <>
      {parts.map((part, i) =>
        /^#[\p{L}\p{N}_]+$/u.test(part) ? (
          <Link key={i} href={`/explore?q=${encodeURIComponent(part.toLowerCase())}`} className="hashtag hover:underline">
            {part}
          </Link>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

export function timeAgo(iso: string) {
  return formatDistanceToNowStrict(new Date(iso), { addSuffix: false })
    .replace(" seconds", "s")
    .replace(" second", "s")
    .replace(" minutes", "m")
    .replace(" minute", "m")
    .replace(" hours", "h")
    .replace(" hour", "h")
    .replace(" days", "d")
    .replace(" day", "d")
    .replace(" months", "mo")
    .replace(" month", "mo")
    .replace(" years", "y")
    .replace(" year", "y");
}

export function PostCard({ post, expanded = false }: { post: Post; expanded?: boolean }) {
  const { userById, currentUser, toggleLike, addComment, toggleBookmark, deletePost, state } = useStore();
  const toast = useToast();
  const [showComments, setShowComments] = useState(expanded);
  const [draft, setDraft] = useState("");
  const [pop, setPop] = useState(false);
  const author = userById(post.userId);
  if (!author || !currentUser) return null;

  const liked = post.likes.includes(currentUser.id);
  const bookmarked = state.bookmarks.includes(post.id);
  const mine = post.userId === currentUser.id;

  const onLike = () => {
    toggleLike(post.id);
    if (!liked) {
      setPop(true);
      window.setTimeout(() => setPop(false), 400);
    }
  };

  const onShare = async () => {
    const url = `${window.location.origin}/p/${post.id}`;
    try {
      await navigator.clipboard.writeText(url);
      toast("Link copied to clipboard");
    } catch {
      toast(url);
    }
  };

  const submitComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    addComment(post.id, draft);
    setDraft("");
  };

  return (
    <article className="card p-4 sm:p-5">
      <header className="flex items-start gap-3">
        <Link href={`/u/${author.handle}`} className="shrink-0">
          <Avatar user={author} />
        </Link>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-1.5 text-sm">
            <Link href={`/u/${author.handle}`} className="flex items-center gap-1 font-semibold hover:underline">
              {fullName(author)}
              {author.verified && <BadgeCheck className="h-4 w-4 text-accent" />}
            </Link>
            <span className="text-muted">@{author.handle}</span>
            <span className="text-muted">·</span>
            <Link href={`/p/${post.id}`} className="text-muted hover:underline" title={new Date(post.createdAt).toLocaleString()}>
              {timeAgo(post.createdAt)}
            </Link>
          </div>
          {post.location && (
            <p className="mt-0.5 flex items-center gap-1 text-xs text-muted">
              <MapPin className="h-3 w-3" /> {post.location}
            </p>
          )}
        </div>
        {mine && (
          <button
            type="button"
            onClick={() => { deletePost(post.id); toast("Post deleted"); }}
            className="rounded-full p-2 text-muted hover:bg-surface-2 hover:text-like"
            aria-label="Delete post"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </header>

      <p className="mt-3 text-[15px] leading-relaxed whitespace-pre-wrap">
        <RichText text={post.text} />
      </p>

      {post.media && (
        <div className="mt-3 overflow-hidden rounded-2xl border border-border">
          <PostArt media={post.media} />
        </div>
      )}

      <footer className="mt-3 flex items-center gap-1 text-sm text-muted">
        <button
          type="button"
          onClick={onLike}
          aria-pressed={liked}
          aria-label={liked ? "Unlike" : "Like"}
          className={clsx("flex items-center gap-1.5 rounded-full px-3 py-1.5 transition hover:bg-surface-2", liked && "text-like")}
        >
          <Heart className={clsx("h-[18px] w-[18px]", liked && "fill-like", pop && "pop")} />
          <span className="tabular-nums">{post.likes.length}</span>
        </button>
        <button
          type="button"
          onClick={() => setShowComments((v) => !v)}
          aria-expanded={showComments}
          className="flex items-center gap-1.5 rounded-full px-3 py-1.5 transition hover:bg-surface-2 hover:text-accent"
        >
          <MessageCircle className="h-[18px] w-[18px]" />
          <span className="tabular-nums">{post.comments.length}</span>
        </button>
        <button type="button" onClick={onShare} className="flex items-center gap-1.5 rounded-full px-3 py-1.5 transition hover:bg-surface-2 hover:text-accent" aria-label="Copy link">
          <Link2 className="h-[18px] w-[18px]" />
        </button>
        <button
          type="button"
          onClick={() => { toggleBookmark(post.id); toast(bookmarked ? "Removed from bookmarks" : "Saved to bookmarks"); }}
          aria-pressed={bookmarked}
          aria-label="Bookmark"
          className={clsx("ml-auto flex items-center rounded-full px-3 py-1.5 transition hover:bg-surface-2", bookmarked && "text-accent")}
        >
          <Bookmark className={clsx("h-[18px] w-[18px]", bookmarked && "fill-accent")} />
        </button>
      </footer>

      {showComments && (
        <section className="mt-3 border-t border-border pt-3">
          {post.comments.length === 0 && <p className="pb-2 text-sm text-muted">No replies yet. Start the conversation.</p>}
          <ul className="space-y-3">
            {post.comments.map((c) => {
              const u = userById(c.userId);
              if (!u) return null;
              return (
                <li key={c.id} className="flex gap-2.5">
                  <Link href={`/u/${u.handle}`}>
                    <Avatar user={u} size="xs" />
                  </Link>
                  <div className="min-w-0 flex-1 rounded-2xl bg-surface-2 px-3 py-2">
                    <div className="flex items-center gap-1.5 text-xs">
                      <Link href={`/u/${u.handle}`} className="font-semibold hover:underline">{fullName(u)}</Link>
                      <span className="text-muted">· {timeAgo(c.createdAt)}</span>
                    </div>
                    <p className="mt-0.5 text-sm">{c.text}</p>
                  </div>
                </li>
              );
            })}
          </ul>
          <form onSubmit={submitComment} className="mt-3 flex items-center gap-2.5">
            <Avatar user={currentUser} size="xs" />
            <input
              className="input py-2 text-sm"
              placeholder="Write a reply"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              aria-label="Write a reply"
            />
            <button type="submit" className="btn btn-primary px-4 py-2 text-sm" disabled={!draft.trim()}>
              Reply
            </button>
          </form>
        </section>
      )}
    </article>
  );
}
