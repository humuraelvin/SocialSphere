"use client";

import { useState } from "react";
import { ImagePlus, MapPin, Send, X } from "lucide-react";
import clsx from "clsx";
import type { Media, MediaKind } from "@/lib/types";
import { useStore } from "@/lib/store";
import { useToast } from "./Toast";
import { Avatar } from "./Avatar";
import { MEDIA_KINDS, PostArt } from "./PostArt";

const MAX = 280;

export function Composer() {
  const { currentUser, createPost } = useStore();
  const toast = useToast();
  const [text, setText] = useState("");
  const [location, setLocation] = useState("");
  const [showLocation, setShowLocation] = useState(false);
  const [showArt, setShowArt] = useState(false);
  const [media, setMedia] = useState<Media | undefined>();
  const [seed] = useState(() => Math.floor(Math.random() * 1000));

  if (!currentUser) return null;

  const remaining = MAX - text.length;
  const canPost = text.trim().length > 0 && remaining >= 0;

  const pick = (kind: MediaKind) => {
    setMedia({ kind, seed: seed + kind.length, alt: `${kind} artwork` });
    setShowArt(false);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canPost) return;
    createPost({ text, media, location: showLocation ? location : undefined });
    setText("");
    setMedia(undefined);
    setLocation("");
    setShowLocation(false);
    toast("Posted to your sphere");
  };

  return (
    <form onSubmit={submit} className="card p-4 sm:p-5">
      <div className="flex gap-3">
        <Avatar user={currentUser} />
        <div className="min-w-0 flex-1">
          <textarea
            className="input min-h-[72px] resize-none border-0 bg-transparent px-0 py-1 text-[15px] focus:shadow-none"
            placeholder="What are you building today?"
            value={text}
            onChange={(e) => setText(e.target.value)}
            aria-label="Post text"
            rows={2}
          />
          {media && (
            <div className="relative mt-2 overflow-hidden rounded-2xl border border-border">
              <PostArt media={media} />
              <button
                type="button"
                onClick={() => setMedia(undefined)}
                className="absolute top-2 right-2 rounded-full bg-black/60 p-1.5 text-white hover:bg-black/80"
                aria-label="Remove visual"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}
          {showArt && (
            <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-6" role="listbox" aria-label="Choose a visual">
              {MEDIA_KINDS.map((kind) => (
                <button
                  key={kind}
                  type="button"
                  role="option"
                  aria-selected={media?.kind === kind}
                  onClick={() => pick(kind)}
                  className="overflow-hidden rounded-xl border border-border transition hover:border-accent focus-visible:border-accent"
                  title={kind}
                >
                  <PostArt media={{ kind, seed: seed + kind.length, alt: kind }} className="aspect-video" />
                </button>
              ))}
            </div>
          )}
          {showLocation && (
            <input
              className="input mt-2 py-2 text-sm"
              placeholder="Add a location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              aria-label="Location"
            />
          )}
        </div>
      </div>

      <div className="mt-3 flex items-center gap-1 border-t border-border pt-3">
        <button
          type="button"
          onClick={() => setShowArt((v) => !v)}
          className={clsx("btn btn-ghost border-0 px-3 py-1.5 text-sm", showArt && "text-accent")}
          aria-pressed={showArt}
        >
          <ImagePlus className="h-4 w-4" /> Visual
        </button>
        <button
          type="button"
          onClick={() => setShowLocation((v) => !v)}
          className={clsx("btn btn-ghost border-0 px-3 py-1.5 text-sm", showLocation && "text-accent")}
          aria-pressed={showLocation}
        >
          <MapPin className="h-4 w-4" /> Location
        </button>
        <span className={clsx("ml-auto text-xs tabular-nums", remaining < 0 ? "text-like" : remaining < 30 ? "text-accent" : "text-muted")}>
          {remaining}
        </span>
        <button type="submit" className="btn btn-primary ml-2 px-4 py-2 text-sm" disabled={!canPost}>
          <Send className="h-4 w-4" /> Post
        </button>
      </div>
    </form>
  );
}
