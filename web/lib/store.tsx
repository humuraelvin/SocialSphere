"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { AppState, Media, Notification, Post, Theme, User } from "./types";
import { createSeedState, DEMO_USER_ID, SIMULATED_REPLIES, STATE_VERSION } from "./seed";
import { handleFromEmail, uid } from "./util";

const STORAGE_KEY = "social-sphere:state";

type Updater = (s: AppState) => AppState;

interface StoreApi {
  state: AppState;
  hydrated: boolean;
  currentUser: User | null;
  userById: (id: string) => User | undefined;
  userByHandle: (handle: string) => User | undefined;
  unreadCount: number;
  // auth
  loginDemo: () => void;
  loginWithEmail: (email: string, name?: string) => void;
  logout: () => void;
  // posts
  createPost: (input: { text: string; media?: Media; location?: string }) => Post | null;
  deletePost: (postId: string) => void;
  toggleLike: (postId: string) => void;
  addComment: (postId: string, text: string) => void;
  toggleBookmark: (postId: string) => void;
  // social
  toggleFollow: (userId: string) => void;
  updateProfile: (patch: Partial<Pick<User, "firstName" | "lastName" | "bio" | "location" | "occupation" | "hue">>) => void;
  // notifications
  markAllRead: () => void;
  // misc
  setTheme: (theme: Theme) => void;
  resetDemo: () => void;
}

const StoreContext = createContext<StoreApi | null>(null);

function loadState(): AppState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AppState;
    if (!parsed || parsed.version !== STATE_VERSION) return null;
    return parsed;
  } catch {
    return null;
  }
}

function saveState(state: AppState) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* storage full or unavailable: demo keeps working in memory */
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(() => createSeedState());
  const [hydrated, setHydrated] = useState(false);
  const timers = useRef<number[]>([]);

  // Hydrate from localStorage once on the client.
  useEffect(() => {
    const saved = loadState();
    if (saved) setState(saved);
    setHydrated(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          const next = JSON.parse(e.newValue) as AppState;
          if (next.version === STATE_VERSION) setState(next);
        } catch {
          /* ignore */
        }
      }
    };
    window.addEventListener("storage", onStorage);
    const t = timers.current;
    return () => {
      window.removeEventListener("storage", onStorage);
      t.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  // Persist + apply theme.
  useEffect(() => {
    if (!hydrated) return;
    saveState(state);
  }, [state, hydrated]);

  useEffect(() => {
    document.documentElement.dataset.theme = state.theme;
  }, [state.theme]);

  const update = useCallback((fn: Updater) => setState((s) => fn(s)), []);

  const currentUser = useMemo(
    () => (state.currentUserId ? state.users.find((u) => u.id === state.currentUserId) ?? null : null),
    [state.currentUserId, state.users],
  );

  const userById = useCallback((id: string) => state.users.find((u) => u.id === id), [state.users]);
  const userByHandle = useCallback((handle: string) => state.users.find((u) => u.handle.toLowerCase() === handle.toLowerCase()), [state.users]);

  const unreadCount = useMemo(() => state.notifications.filter((n) => !n.read).length, [state.notifications]);

  const schedule = useCallback((ms: number, fn: () => void) => {
    const id = window.setTimeout(fn, ms);
    timers.current.push(id);
  }, []);

  /** Simulated community activity so a fresh post feels alive. */
  const simulateEngagement = useCallback(
    (postId: string, authorId: string) => {
      const pick = (s: AppState, exclude: string[]) => {
        const pool = s.users.filter((u) => u.id !== authorId && !exclude.includes(u.id));
        return pool[Math.floor(Math.random() * pool.length)];
      };
      schedule(2500, () =>
        update((s) => {
          const post = s.posts.find((p) => p.id === postId);
          if (!post) return s;
          const actor = pick(s, post.likes);
          if (!actor) return s;
          const notif: Notification = { id: uid("n"), type: "like", actorId: actor.id, postId, createdAt: new Date().toISOString(), read: false };
          return {
            ...s,
            posts: s.posts.map((p) => (p.id === postId ? { ...p, likes: [...p.likes, actor.id] } : p)),
            notifications: [notif, ...s.notifications],
          };
        }),
      );
      schedule(6500, () =>
        update((s) => {
          const post = s.posts.find((p) => p.id === postId);
          if (!post) return s;
          const actor = pick(s, post.comments.map((c) => c.userId));
          if (!actor) return s;
          const text = SIMULATED_REPLIES[Math.floor(Math.random() * SIMULATED_REPLIES.length)];
          const now = new Date().toISOString();
          const notif: Notification = { id: uid("n"), type: "comment", actorId: actor.id, postId, text, createdAt: now, read: false };
          return {
            ...s,
            posts: s.posts.map((p) =>
              p.id === postId ? { ...p, comments: [...p.comments, { id: uid("c"), userId: actor.id, text, createdAt: now }] } : p,
            ),
            notifications: [notif, ...s.notifications],
          };
        }),
      );
    },
    [schedule, update],
  );

  const api = useMemo<StoreApi>(() => {
    const requireUser = (s: AppState) => s.users.find((u) => u.id === s.currentUserId);

    return {
      state,
      hydrated,
      currentUser,
      userById,
      userByHandle,
      unreadCount,

      loginDemo: () => update((s) => ({ ...s, currentUserId: DEMO_USER_ID })),

      loginWithEmail: (email, name) =>
        update((s) => {
          const existing = s.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
          if (existing) return { ...s, currentUserId: existing.id };
          const base = handleFromEmail(email);
          let handle = base;
          let n = 1;
          while (s.users.some((u) => u.handle === handle)) handle = `${base}${n++}`;
          const [first = "New", ...rest] = (name?.trim() || base).split(/\s+/);
          const user: User = {
            id: uid("u"),
            handle,
            firstName: first.charAt(0).toUpperCase() + first.slice(1),
            lastName: rest.join(" ") || "Member",
            email,
            bio: "Just joined Social Sphere.",
            location: "",
            occupation: "",
            hue: Math.floor(Math.random() * 360),
            following: ["u_alice", "u_marcus", "u_nadia", DEMO_USER_ID],
            joinedAt: new Date().toISOString(),
          };
          return { ...s, users: [...s.users, user], currentUserId: user.id };
        }),

      logout: () => update((s) => ({ ...s, currentUserId: null })),

      createPost: ({ text, media, location }) => {
        const me = requireUser(state);
        if (!me || !text.trim()) return null;
        const post: Post = {
          id: uid("p"),
          userId: me.id,
          text: text.trim(),
          media,
          location: location?.trim() || undefined,
          likes: [],
          comments: [],
          createdAt: new Date().toISOString(),
        };
        update((s) => ({ ...s, posts: [post, ...s.posts] }));
        simulateEngagement(post.id, me.id);
        return post;
      },

      deletePost: (postId) =>
        update((s) => ({
          ...s,
          posts: s.posts.filter((p) => p.id !== postId),
          bookmarks: s.bookmarks.filter((b) => b !== postId),
          notifications: s.notifications.filter((n) => n.postId !== postId),
        })),

      toggleLike: (postId) =>
        update((s) => {
          const me = requireUser(s);
          if (!me) return s;
          return {
            ...s,
            posts: s.posts.map((p) =>
              p.id !== postId ? p : { ...p, likes: p.likes.includes(me.id) ? p.likes.filter((id) => id !== me.id) : [...p.likes, me.id] },
            ),
          };
        }),

      addComment: (postId, text) =>
        update((s) => {
          const me = requireUser(s);
          if (!me || !text.trim()) return s;
          return {
            ...s,
            posts: s.posts.map((p) =>
              p.id !== postId ? p : { ...p, comments: [...p.comments, { id: uid("c"), userId: me.id, text: text.trim(), createdAt: new Date().toISOString() }] },
            ),
          };
        }),

      toggleBookmark: (postId) =>
        update((s) => ({
          ...s,
          bookmarks: s.bookmarks.includes(postId) ? s.bookmarks.filter((b) => b !== postId) : [postId, ...s.bookmarks],
        })),

      toggleFollow: (userId) =>
        update((s) => {
          const me = requireUser(s);
          if (!me || me.id === userId) return s;
          const following = me.following.includes(userId);
          return {
            ...s,
            users: s.users.map((u) =>
              u.id !== me.id ? u : { ...u, following: following ? u.following.filter((id) => id !== userId) : [...u.following, userId] },
            ),
          };
        }),

      updateProfile: (patch) =>
        update((s) => ({
          ...s,
          users: s.users.map((u) => (u.id === s.currentUserId ? { ...u, ...patch } : u)),
        })),

      markAllRead: () => update((s) => ({ ...s, notifications: s.notifications.map((n) => ({ ...n, read: true })) })),

      setTheme: (theme) => update((s) => ({ ...s, theme })),

      resetDemo: () => {
        timers.current.forEach((id) => window.clearTimeout(id));
        timers.current = [];
        update((s) => ({ ...createSeedState(), theme: s.theme, currentUserId: s.currentUserId ? DEMO_USER_ID : null }));
      },
    };
  }, [state, hydrated, currentUser, userById, userByHandle, unreadCount, update, simulateEngagement]);

  return <StoreContext.Provider value={api}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreApi {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}
