export type MediaKind = "aurora" | "mesh" | "rings" | "grid" | "waves" | "sunset";

export interface Media {
  kind: MediaKind;
  seed: number;
  alt: string;
}

export interface User {
  id: string;
  handle: string;
  firstName: string;
  lastName: string;
  email: string;
  bio: string;
  location: string;
  occupation: string;
  hue: number;
  following: string[];
  joinedAt: string;
  verified?: boolean;
  isDemo?: boolean;
}

export interface Comment {
  id: string;
  userId: string;
  text: string;
  createdAt: string;
}

export interface Post {
  id: string;
  userId: string;
  text: string;
  media?: Media;
  location?: string;
  likes: string[];
  comments: Comment[];
  createdAt: string;
}

export type NotificationType = "like" | "comment" | "follow" | "mention";

export interface Notification {
  id: string;
  type: NotificationType;
  actorId: string;
  postId?: string;
  text?: string;
  createdAt: string;
  read: boolean;
}

export type Theme = "dark" | "light";

export interface AppState {
  version: number;
  users: User[];
  posts: Post[];
  notifications: Notification[];
  bookmarks: string[];
  currentUserId: string | null;
  theme: Theme;
}
