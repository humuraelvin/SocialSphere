"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, Bell, Heart, MessageCircle, Sparkles, UserPlus, Zap } from "lucide-react";
import { useStore } from "@/lib/store";
import { Logo } from "@/components/Logo";
import { Avatar } from "@/components/Avatar";
import { PostArt } from "@/components/PostArt";

const FEATURES = [
  { icon: Zap, title: "Instant feed", text: "Optimistic likes and comments. Everything responds the moment you tap." },
  { icon: UserPlus, title: "Follow people", text: "Build a timeline from the designers, engineers and makers you care about." },
  { icon: Bell, title: "Live notifications", text: "Likes, replies and new followers arrive as they happen." },
];

export default function LandingPage() {
  const router = useRouter();
  const { hydrated, currentUser, loginDemo, loginWithEmail, state, userById } = useStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [mode, setMode] = useState<"login" | "register">("login");
  const [error, setError] = useState("");

  useEffect(() => {
    if (hydrated && currentUser) router.replace("/home");
  }, [hydrated, currentUser, router]);

  const previewPost = state.posts.find((p) => p.id === "p3") ?? state.posts[0];
  const previewUser = previewPost ? userById(previewPost.userId) : undefined;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      setError("Enter a valid email address.");
      return;
    }
    if (password.length < 4) {
      setError("Password must be at least 4 characters (demo accepts anything).");
      return;
    }
    setError("");
    loginWithEmail(email, mode === "register" ? name : undefined);
    router.push("/home");
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-bg">
      <div className="glow-orb -top-32 -left-24 h-[28rem] w-[28rem] bg-accent-2" />
      <div className="glow-orb top-1/3 -right-40 h-[30rem] w-[30rem] bg-accent" />

      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <Logo />
        <button type="button" onClick={() => { loginDemo(); router.push("/home"); }} className="btn btn-ghost text-sm">
          Open the demo <ArrowRight className="h-4 w-4" />
        </button>
      </header>

      <section className="relative z-10 mx-auto grid max-w-6xl gap-12 px-6 pt-8 pb-20 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:pt-16">
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-muted">
            <Sparkles className="h-3.5 w-3.5 text-accent" /> Demo mode: data is stored in your browser
          </span>
          <h1 className="mt-5 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            Your people, <span className="text-gradient">your sphere.</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg text-muted">
            Social Sphere is a fast, focused social network. Share what you are building, follow the people who inspire you, and keep up with
            replies without the noise.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <button type="button" onClick={() => { loginDemo(); router.push("/home"); }} className="btn btn-primary text-base">
              Continue as demo user <ArrowRight className="h-4 w-4" />
            </button>
            <a href="#signin" className="btn btn-ghost text-base">
              Sign in with email
            </a>
          </div>

          <ul className="mt-12 grid gap-5 sm:grid-cols-3">
            {FEATURES.map((f) => (
              <li key={f.title} className="card p-4">
                <f.icon className="h-5 w-5 text-accent" />
                <p className="mt-3 font-semibold">{f.title}</p>
                <p className="mt-1 text-sm text-muted">{f.text}</p>
              </li>
            ))}
          </ul>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.15 }} className="space-y-5">
          {previewPost && previewUser && (
            <div className="card hidden overflow-hidden p-4 lg:block" aria-hidden>
              <div className="flex items-center gap-3">
                <Avatar user={previewUser} size="sm" />
                <div>
                  <p className="text-sm font-semibold">{previewUser.firstName} {previewUser.lastName}</p>
                  <p className="text-xs text-muted">@{previewUser.handle} · 4h</p>
                </div>
              </div>
              <p className="mt-3 text-sm">{previewPost.text}</p>
              {previewPost.media && (
                <div className="mt-3 overflow-hidden rounded-xl">
                  <PostArt media={previewPost.media} />
                </div>
              )}
              <div className="mt-3 flex gap-5 text-sm text-muted">
                <span className="flex items-center gap-1.5"><Heart className="h-4 w-4 fill-like text-like" /> {previewPost.likes.length}</span>
                <span className="flex items-center gap-1.5"><MessageCircle className="h-4 w-4" /> {previewPost.comments.length}</span>
              </div>
            </div>
          )}

          <form id="signin" onSubmit={submit} className="card p-6">
            <div className="flex gap-1 rounded-full bg-surface-2 p-1 text-sm font-medium">
              {(["login", "register"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMode(m)}
                  className={`flex-1 rounded-full py-1.5 transition ${mode === m ? "bg-surface shadow" : "text-muted"}`}
                >
                  {m === "login" ? "Sign in" : "Create account"}
                </button>
              ))}
            </div>
            <div className="mt-5 space-y-3">
              {mode === "register" && (
                <input className="input" placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
              )}
              <input className="input" placeholder="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
              <input className="input" placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
              {error && <p className="text-sm text-like">{error}</p>}
              <button type="submit" className="btn btn-primary w-full">
                {mode === "login" ? "Sign in" : "Create account"}
              </button>
              <p className="text-center text-xs text-muted">Any email and password work in demo mode. Nothing leaves your browser.</p>
            </div>
          </form>
        </motion.div>
      </section>

      <footer className="relative z-10 mx-auto max-w-6xl px-6 pb-10 text-xs text-muted">
        Social Sphere · Original stack: Node/Express + MongoDB API with a React client. This demo runs the same product entirely in your browser.
      </footer>
    </main>
  );
}
