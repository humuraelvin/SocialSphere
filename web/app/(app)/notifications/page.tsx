"use client";

import Link from "next/link";
import { AtSign, BellOff, CheckCheck, Heart, MessageCircle, UserPlus } from "lucide-react";
import clsx from "clsx";
import { useStore } from "@/lib/store";
import { Avatar } from "@/components/Avatar";
import { EmptyState, PageTitle } from "@/components/EmptyState";
import { timeAgo } from "@/components/PostCard";
import { fullName } from "@/lib/util";
import type { NotificationType } from "@/lib/types";

const ICONS: Record<NotificationType, { icon: typeof Heart; cls: string }> = {
  like: { icon: Heart, cls: "bg-like/15 text-like" },
  comment: { icon: MessageCircle, cls: "bg-accent/15 text-accent" },
  follow: { icon: UserPlus, cls: "bg-ok/15 text-ok" },
  mention: { icon: AtSign, cls: "bg-accent-2/20 text-accent-2" },
};

export default function NotificationsPage() {
  const { state, userById, markAllRead, unreadCount } = useStore();
  const items = [...state.notifications].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <PageTitle title="Notifications" subtitle={unreadCount ? `${unreadCount} unread` : "You are all caught up"}>
        <button type="button" onClick={markAllRead} className="btn btn-ghost text-sm" disabled={unreadCount === 0}>
          <CheckCheck className="h-4 w-4" /> Mark all read
        </button>
      </PageTitle>

      {items.length === 0 ? (
        <EmptyState icon={BellOff} title="Nothing yet" text="Likes, replies and new followers will show up here." />
      ) : (
        <ul className="card divide-y divide-border overflow-hidden">
          {items.map((n) => {
            const actor = userById(n.actorId);
            if (!actor) return null;
            const post = n.postId ? state.posts.find((p) => p.id === n.postId) : undefined;
            const { icon: Icon, cls } = ICONS[n.type];
            const verb =
              n.type === "like" ? "liked your post" : n.type === "comment" ? "replied to your post" : n.type === "follow" ? "started following you" : "mentioned you";
            const href = n.type === "follow" ? `/u/${actor.handle}` : post ? `/p/${post.id}` : `/u/${actor.handle}`;
            return (
              <li key={n.id}>
                <Link href={href} className={clsx("flex gap-3 px-4 py-3.5 transition hover:bg-surface-2", !n.read && "bg-accent/5")}>
                  <span className="relative shrink-0">
                    <Avatar user={actor} size="md" />
                    <span className={clsx("absolute -right-1 -bottom-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-surface", cls)}>
                      <Icon className="h-3 w-3" />
                    </span>
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm">
                      <span className="font-semibold">{fullName(actor)}</span> {verb}
                      <span className="text-muted"> · {timeAgo(n.createdAt)}</span>
                    </p>
                    {n.text && <p className="mt-0.5 truncate text-sm text-muted">&ldquo;{n.text}&rdquo;</p>}
                    {!n.text && post && <p className="mt-0.5 truncate text-sm text-muted">{post.text}</p>}
                  </div>
                  {!n.read && <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-accent" aria-label="Unread" />}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
