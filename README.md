# Social Sphere

A social media platform: a home feed, posts with visuals, likes, comments, follows, profiles, explore/search and notifications.

## Live demo

**https://social-sphere-one-mu.vercel.app**

The live demo is the Next.js app in [`web/`](web/). It runs the whole product client-side in **demo mode**: a typed store over `localStorage` seeded with realistic users and posts, so nothing is sent to a server and every visitor gets their own sandbox. Use **Continue as demo user** or sign in with any email and password.

Run it locally:

```bash
cd web
npm install
npm run dev
# open http://localhost:3000
```

Build for production with `npm run build && npm start`.

## Repository layout

| Folder      | What it is                                                                                   |
| ----------- | -------------------------------------------------------------------------------------------- |
| `web/`      | Next.js 15 (App Router) + TypeScript + Tailwind v4 web app. This is what is deployed.         |
| `backend/`  | Original Node/Express + MongoDB REST API (auth with JWT, users, friends, posts, likes).        |
| `frontend/` | Original React + Vite client (Material UI, Redux) that talks to `backend/`.                    |

## Running the original stack

```bash
# API (needs a MongoDB connection string in backend/.env as MONGO_URL)
cd backend && npm install && npm start

# Client
cd frontend && npm install && npm run dev
```
