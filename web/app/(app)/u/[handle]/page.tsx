"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { format } from "date-fns";
import { AnimatePresence, motion } from "framer-motion";
import { BadgeCheck, Briefcase, CalendarDays, FileText, Heart, MapPin, Pencil, UserX, X } from "lucide-react";
import clsx from "clsx";
import { useStore } from "@/lib/store";
import type { User } from "@/lib/types";
import { Avatar, avatarGradient } from "@/components/Avatar";
import { PostCard } from "@/components/PostCard";
import { FollowButton, UserCard } from "@/components/UserCard";
import { EmptyState } from "@/components/EmptyState";
import { useToast } from "@/components/Toast";
import { fullName } from "@/lib/util";

type Tab = "posts" | "likes" | "followers" | "following";

function EditProfileModal({ user, onClose }: { user: User; onClose: () => void }) {
  const { updateProfile } = useStore();
  const toast = useToast();
  const [form, setForm] = useState({
    firstName: user.firstName,
    lastName: user.lastName,
    bio: user.bio,
    location: user.location,
    occupation: user.occupation,
    hue: user.hue,
  });
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: k === "hue" ? Number(e.target.value) : e.target.value }));

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.firstName.trim()) return;
    updateProfile({ ...form, firstName: form.firstName.trim(), lastName: form.lastName.trim() });
    toast("Profile updated");
    onClose();
  };

  return (
    <motion.div
      className="fixed inset-0 z-40 flex items-end justify-center bg-black/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-profile-title"
    >
      <motion.form
        onSubmit={save}
        onClick={(e) => e.stopPropagation()}
        initial={{ y: 24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 24, opacity: 0 }}
        className="card w-full max-w-lg rounded-b-none p-5 sm:rounded-b-[18px]"
      >
        <div className="flex items-center justify-between">
          <h2 id="edit-profile-title" className="text-lg font-semibold">Edit profile</h2>
          <button type="button" onClick={onClose} className="rounded-full p-2 hover:bg-surface-2" aria-label="Close">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-4 flex items-center gap-4">
          <span className="flex h-16 w-16 items-center justify-center rounded-full text-lg font-bold text-white" style={{ background: avatarGradient(form.hue) }}>
            {(form.firstName[0] ?? "") + (form.lastName[0] ?? "")}
          </span>
          <label className="flex-1 text-sm">
            <span className="text-muted">Avatar colour</span>
            <input type="range" min={0} max={359} value={form.hue} onChange={set("hue")} className="mt-1 w-full accent-[var(--accent)]" />
          </label>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="text-sm">
            <span className="text-muted">First name</span>
            <input className="input mt-1" value={form.firstName} onChange={set("firstName")} required maxLength={40} />
          </label>
          <label className="text-sm">
            <span className="text-muted">Last name</span>
            <input className="input mt-1" value={form.lastName} onChange={set("lastName")} maxLength={40} />
          </label>
          <label className="text-sm sm:col-span-2">
            <span className="text-muted">Bio</span>
            <textarea className="input mt-1 resize-none" rows={3} value={form.bio} onChange={set("bio")} maxLength={160} />
          </label>
          <label className="text-sm">
            <span className="text-muted">Location</span>
            <input className="input mt-1" value={form.location} onChange={set("location")} maxLength={60} />
          </label>
          <label className="text-sm">
            <span className="text-muted">Occupation</span>
            <input className="input mt-1" value={form.occupation} onChange={set("occupation")} maxLength={60} />
          </label>
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="btn btn-ghost">Cancel</button>
          <button type="submit" className="btn btn-primary">Save changes</button>
        </div>
      </motion.form>
    </motion.div>
  );
}

export default function ProfilePage() {
  const params = useParams<{ handle: string }>();
  const { state, userByHandle, currentUser } = useStore();
  const [tab, setTab] = useState<Tab>("posts");
  const [editing, setEditing] = useState(false);

  const user = userByHandle(decodeURIComponent(params.handle ?? ""));

  const followers = useMemo(() => (user ? state.users.filter((u) => u.following.includes(user.id)) : []), [state.users, user]);
  const following = useMemo(() => (user ? user.following.map((id) => state.users.find((u) => u.id === id)).filter((u): u is User => Boolean(u)) : []), [state.users, user]);
  const posts = useMemo(() => (user ? state.posts.filter((p) => p.userId === user.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt)) : []), [state.posts, user]);
  const liked = useMemo(() => (user ? state.posts.filter((p) => p.likes.includes(user.id)).sort((a, b) => b.createdAt.localeCompare(a.createdAt)) : []), [state.posts, user]);

  if (!user) {
    return (
      <div className="mx-auto max-w-2xl">
        <EmptyState
          icon={UserX}
          title="This profile does not exist"
          text={`We could not find anyone with the handle @${params.handle}.`}
          action={<Link href="/explore" className="btn btn-primary">Explore people</Link>}
        />
      </div>
    );
  }

  const isMe = currentUser?.id === user.id;
  const followsYou = currentUser ? user.following.includes(currentUser.id) : false;
  const totalLikes = posts.reduce((n, p) => n + p.likes.length, 0);

  const tabs: Array<[Tab, string, number]> = [
    ["posts", "Posts", posts.length],
    ["likes", "Likes", liked.length],
    ["followers", "Followers", followers.length],
    ["following", "Following", following.length],
  ];

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <section className="card overflow-hidden">
        <div
          className="h-32 sm:h-40"
          style={{ background: `linear-gradient(120deg, hsl(${user.hue} 70% 35%), hsl(${(user.hue + 60) % 360} 70% 45%), hsl(${(user.hue + 120) % 360} 65% 35%))` }}
        />
        <div className="px-5 pb-5">
          <div className="-mt-10 flex items-end justify-between gap-3">
            <Avatar user={user} size="xl" className="ring-4 ring-surface" />
            {isMe ? (
              <button type="button" onClick={() => setEditing(true)} className="btn btn-ghost">
                <Pencil className="h-4 w-4" /> Edit profile
              </button>
            ) : (
              <FollowButton user={user} size="md" />
            )}
          </div>
          <div className="mt-3">
            <h1 className="flex items-center gap-1.5 text-xl font-bold">
              {fullName(user)}
              {user.verified && <BadgeCheck className="h-5 w-5 text-accent" />}
            </h1>
            <p className="text-sm text-muted">
              @{user.handle}
              {followsYou && <span className="ml-2 rounded-md bg-surface-2 px-1.5 py-0.5 text-xs">Follows you</span>}
            </p>
          </div>
          {user.bio && <p className="mt-3 text-[15px]">{user.bio}</p>}
          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
            {user.occupation && <li className="flex items-center gap-1.5"><Briefcase className="h-4 w-4" /> {user.occupation}</li>}
            {user.location && <li className="flex items-center gap-1.5"><MapPin className="h-4 w-4" /> {user.location}</li>}
            <li className="flex items-center gap-1.5"><CalendarDays className="h-4 w-4" /> Joined {format(new Date(user.joinedAt), "MMM yyyy")}</li>
          </ul>
          <dl className="mt-4 grid grid-cols-4 gap-2 rounded-2xl bg-surface-2 p-3 text-center">
            {[
              ["Posts", posts.length],
              ["Followers", followers.length],
              ["Following", following.length],
              ["Likes received", totalLikes],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="text-xs text-muted">{k}</dt>
                <dd className="text-lg font-bold tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <div className="flex gap-1 overflow-x-auto rounded-full bg-surface p-1 text-sm font-medium" role="tablist">
        {tabs.map(([key, label, count]) => (
          <button
            key={key}
            role="tab"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={clsx("flex-1 rounded-full px-3 py-1.5 whitespace-nowrap transition", tab === key ? "bg-surface-2 text-text shadow" : "text-muted hover:text-text")}
          >
            {label} <span className="text-xs opacity-70">{count}</span>
          </button>
        ))}
      </div>

      {tab === "posts" &&
        (posts.length === 0 ? (
          <EmptyState icon={FileText} title="No posts yet" text={isMe ? "Share your first update from the home feed." : `${user.firstName} has not posted anything yet.`} />
        ) : (
          <div className="space-y-4">{posts.map((p) => <PostCard key={p.id} post={p} />)}</div>
        ))}
      {tab === "likes" &&
        (liked.length === 0 ? (
          <EmptyState icon={Heart} title="No likes yet" text="Liked posts will appear here." />
        ) : (
          <div className="space-y-4">{liked.map((p) => <PostCard key={p.id} post={p} />)}</div>
        ))}
      {(tab === "followers" || tab === "following") && (
        <section className="card p-4">
          {(tab === "followers" ? followers : following).length === 0 ? (
            <p className="py-6 text-center text-sm text-muted">Nobody here yet.</p>
          ) : (
            <ul className="space-y-3.5">
              {(tab === "followers" ? followers : following).map((u) => (
                <li key={u.id}>
                  <UserCard user={u} subtitle={`@${u.handle} · ${u.occupation || u.location}`} />
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <AnimatePresence>{editing && <EditProfileModal user={user} onClose={() => setEditing(false)} />}</AnimatePresence>
    </div>
  );
}
