import type { AppState, Media, Notification, Post, User } from "./types";
import { daysAgo, hoursAgo, minutesAgo } from "./util";

export const STATE_VERSION = 3;
export const DEMO_USER_ID = "u_demo";

type SeedUser = Omit<User, "following" | "joinedAt"> & { following?: string[]; joinedDaysAgo?: number };

const seedUsers: SeedUser[] = [
  {
    id: DEMO_USER_ID,
    handle: "elvin",
    firstName: "Elvin",
    lastName: "Humura",
    email: "demo@socialsphere.app",
    bio: "Full-stack developer building Social Sphere. Shipping things, one commit at a time.",
    location: "Kigali, Rwanda",
    occupation: "Software Engineer",
    hue: 190,
    verified: true,
    isDemo: true,
    following: ["u_alice", "u_marcus", "u_nadia", "u_kwame", "u_lina"],
  },
  { id: "u_alice", handle: "alicej", firstName: "Alice", lastName: "Johnson", email: "alice@example.com", bio: "Graphic designer. Colour theory nerd. Plants > pets.", location: "Boston, MA", occupation: "Graphic Designer", hue: 330, following: ["u_demo", "u_marcus", "u_lina", "u_sophie"] },
  { id: "u_marcus", handle: "marcusdev", firstName: "Marcus", lastName: "Okafor", email: "marcus@example.com", bio: "Backend engineer. Distributed systems, coffee and trail running.", location: "Lagos, Nigeria", occupation: "Backend Engineer", hue: 25, verified: true, following: ["u_demo", "u_alice", "u_kwame", "u_diego"] },
  { id: "u_nadia", handle: "nadia.codes", firstName: "Nadia", lastName: "Haddad", email: "nadia@example.com", bio: "Product manager by day, amateur astrophotographer by night.", location: "Berlin, Germany", occupation: "Product Manager", hue: 260, following: ["u_demo", "u_alice", "u_sophie"] },
  { id: "u_kwame", handle: "kwame", firstName: "Kwame", lastName: "Mensah", email: "kwame@example.com", bio: "Mobile dev and part-time DJ. Accra to the world.", location: "Accra, Ghana", occupation: "Mobile Developer", hue: 140, following: ["u_demo", "u_marcus", "u_lina"] },
  { id: "u_lina", handle: "lina.ux", firstName: "Lina", lastName: "Park", email: "lina@example.com", bio: "UX researcher. I ask 'why' until it gets uncomfortable.", location: "Seoul, South Korea", occupation: "UX Researcher", hue: 300, following: ["u_alice", "u_nadia", "u_demo"] },
  { id: "u_diego", handle: "diegor", firstName: "Diego", lastName: "Ramírez", email: "diego@example.com", bio: "Data scientist. Charts, chess and ceviche.", location: "Lima, Peru", occupation: "Data Scientist", hue: 45, following: ["u_marcus", "u_sophie"] },
  { id: "u_sophie", handle: "sophiewrites", firstName: "Sophie", lastName: "Laurent", email: "sophie@example.com", bio: "Technical writer. Documentation is a love language.", location: "Lyon, France", occupation: "Technical Writer", hue: 10, following: ["u_nadia", "u_lina", "u_demo"] },
  { id: "u_amara", handle: "amara_n", firstName: "Amara", lastName: "Niyonzima", email: "amara@example.com", bio: "Frontend engineer. CSS grid enthusiast. Kigali tech community.", location: "Kigali, Rwanda", occupation: "Frontend Engineer", hue: 200, following: ["u_demo", "u_alice"] },
  { id: "u_tom", handle: "tomfit", firstName: "Tom", lastName: "Becker", email: "tom@example.com", bio: "DevOps. Kubernetes whisperer. Weekend cyclist.", location: "Austin, TX", occupation: "DevOps Engineer", hue: 85, following: ["u_marcus", "u_kwame"] },
  { id: "u_priya", handle: "priya.s", firstName: "Priya", lastName: "Sharma", email: "priya@example.com", bio: "ML engineer. Currently obsessed with small models on the edge.", location: "Bengaluru, India", occupation: "ML Engineer", hue: 350, verified: true, following: ["u_diego", "u_demo", "u_nadia"] },
];

const m = (kind: Media["kind"], seed: number, alt: string): Media => ({ kind, seed, alt });

type SeedPost = Omit<Post, "likes" | "comments" | "createdAt"> & {
  likes: string[];
  comments: Array<[string, string, number]>; // [userId, text, minutes after post]
  at: string;
};

const seedPosts: SeedPost[] = [
  {
    id: "p1",
    userId: "u_alice",
    text: "Finished the brand refresh for a local coffee roaster today. Warm palette, chunky serif, and a mascot that is 70% beans. #design #branding",
    media: m("sunset", 11, "Warm sunset-toned abstract artwork"),
    location: "Boston, MA",
    likes: ["u_demo", "u_marcus", "u_lina", "u_sophie", "u_nadia", "u_amara"],
    comments: [
      ["u_lina", "That mascot is going to sell more coffee than the coffee.", 14],
      ["u_demo", "The palette is gorgeous. Would love to see the type specimen!", 40],
    ],
    at: minutesAgo(38),
  },
  {
    id: "p2",
    userId: "u_marcus",
    text: "Migrated our job queue from polling to a push model and p95 latency dropped from 2.1s to 180ms. Sometimes the boring fix is the right fix. #backend #performance",
    likes: ["u_demo", "u_tom", "u_kwame", "u_diego", "u_priya"],
    comments: [
      ["u_tom", "Boring fixes keep the pager quiet. Love it.", 25],
      ["u_priya", "What are you using for the push layer?", 60],
      ["u_marcus", "Redis streams for now, might move to NATS later.", 75],
    ],
    at: hoursAgo(2),
  },
  {
    id: "p3",
    userId: "u_nadia",
    text: "Caught the Orion Nebula from my balcony last night with a 4-minute stack. Berlin light pollution is brutal but the colours still came through. #astrophotography",
    media: m("aurora", 3, "Nebula-like aurora artwork in blue and violet"),
    location: "Berlin, Germany",
    likes: ["u_demo", "u_alice", "u_sophie", "u_lina", "u_kwame", "u_priya", "u_diego", "u_tom"],
    comments: [["u_sophie", "This is stunning. What scope?", 120]],
    at: hoursAgo(4),
  },
  {
    id: "p4",
    userId: "u_kwame",
    text: "Shipped offline mode in the Accra transit app. Routes now cache locally, so no more blank screens in the tunnel under Circle. #mobile #offlinefirst",
    media: m("grid", 7, "Grid of warm tiles representing a transit map"),
    location: "Accra, Ghana",
    likes: ["u_demo", "u_marcus", "u_amara", "u_tom"],
    comments: [["u_amara", "Offline-first is the real accessibility feature.", 30]],
    at: hoursAgo(6),
  },
  {
    id: "p5",
    userId: "u_lina",
    text: "Ran 12 user interviews this week. The feature everyone asked for was not the one in the roadmap. Again. #ux #research",
    likes: ["u_alice", "u_nadia", "u_sophie", "u_demo"],
    comments: [["u_nadia", "Roadmaps are hypotheses. Interviews are evidence.", 45]],
    at: hoursAgo(9),
  },
  {
    id: "p6",
    userId: "u_demo",
    text: "Rebuilt the Social Sphere feed with optimistic updates. Likes feel instant now, even on a slow connection. Next up: notifications. #buildinpublic #react",
    media: m("waves", 5, "Flowing blue waves artwork"),
    location: "Kigali, Rwanda",
    likes: ["u_alice", "u_marcus", "u_amara", "u_kwame", "u_priya", "u_lina", "u_nadia"],
    comments: [
      ["u_amara", "The transitions are so smooth. Framer Motion?", 20],
      ["u_marcus", "Ship it.", 50],
    ],
    at: hoursAgo(13),
  },
  {
    id: "p7",
    userId: "u_diego",
    text: "Plotted 10 years of Lima rainfall against ceviche searches. Correlation: zero. Enjoyment of the exercise: very high. #data #charts",
    media: m("rings", 9, "Concentric rings artwork in green and cyan"),
    likes: ["u_priya", "u_marcus", "u_demo"],
    comments: [["u_priya", "Peer review: methodology is delicious.", 90]],
    at: hoursAgo(18),
  },
  {
    id: "p8",
    userId: "u_sophie",
    text: "Rewrote our getting-started guide from 14 pages to 3. Support tickets for onboarding dropped 40% in a week. Fewer words, more done. #docs #writing",
    likes: ["u_lina", "u_nadia", "u_demo", "u_tom", "u_alice"],
    comments: [["u_lina", "Deleting is the hardest editing.", 35]],
    at: daysAgo(1),
  },
  {
    id: "p9",
    userId: "u_amara",
    text: "Kigali frontend meetup tonight at Norrsken. Talking about container queries and why you can finally stop writing media queries for components. #kigali #css",
    media: m("mesh", 2, "Colourful mesh gradient artwork"),
    location: "Kigali, Rwanda",
    likes: ["u_demo", "u_kwame", "u_alice"],
    comments: [["u_demo", "Saving a seat in the front row.", 10]],
    at: daysAgo(1.2),
  },
  {
    id: "p10",
    userId: "u_tom",
    text: "Cluster upgrade went through with zero downtime. Rehearsed it four times in staging. Boring on purpose. #devops #kubernetes",
    likes: ["u_marcus", "u_kwame", "u_demo"],
    comments: [],
    at: daysAgo(1.5),
  },
  {
    id: "p11",
    userId: "u_priya",
    text: "Got a 30M-parameter model running on a Raspberry Pi at 12 tokens per second. Edge inference is getting genuinely useful. #ml #edge",
    media: m("aurora", 21, "Aurora artwork in teal and purple"),
    location: "Bengaluru, India",
    likes: ["u_diego", "u_marcus", "u_demo", "u_nadia", "u_tom", "u_kwame"],
    comments: [
      ["u_diego", "What quantisation did you end up with?", 40],
      ["u_priya", "4-bit with a small calibration set. Quality held up better than expected.", 55],
    ],
    at: daysAgo(2),
  },
  {
    id: "p12",
    userId: "u_alice",
    text: "Sketchbook Sunday. No client work, no deadlines, just ink and a very opinionated cat. #sketch #sunday",
    media: m("sunset", 4, "Soft sunset gradient artwork"),
    likes: ["u_lina", "u_sophie", "u_demo"],
    comments: [],
    at: daysAgo(2.4),
  },
  {
    id: "p13",
    userId: "u_marcus",
    text: "Trail run at 5am, 14km, legs destroyed, brain reset. Highly recommend running before the laptop opens. #running",
    location: "Lagos, Nigeria",
    likes: ["u_tom", "u_kwame", "u_demo", "u_alice"],
    comments: [["u_tom", "Cycling version of this tomorrow.", 120]],
    at: daysAgo(3),
  },
  {
    id: "p14",
    userId: "u_nadia",
    text: "Quarterly planning done. We said no to eleven things and yes to three. The three are going to be great. #product",
    likes: ["u_lina", "u_sophie", "u_demo", "u_marcus"],
    comments: [],
    at: daysAgo(3.5),
  },
  {
    id: "p15",
    userId: "u_kwame",
    text: "Playing a sunset set at Labadi Beach this Saturday. Afrobeats, amapiano and a few surprises. Come say hi. #accra #music",
    media: m("waves", 12, "Ocean wave artwork in blues"),
    location: "Accra, Ghana",
    likes: ["u_demo", "u_amara", "u_alice", "u_diego"],
    comments: [["u_amara", "Booking flights.", 200]],
    at: daysAgo(4),
  },
  {
    id: "p16",
    userId: "u_demo",
    text: "Hello Social Sphere. First post from the new web app. If you can read this, the feed works. #hello",
    likes: ["u_alice", "u_marcus", "u_nadia", "u_kwame", "u_lina", "u_sophie", "u_amara", "u_tom", "u_priya", "u_diego"],
    comments: [
      ["u_alice", "Welcome! The redesign looks great.", 15],
      ["u_kwame", "Feed works. Likes work. Comments work.", 30],
    ],
    at: daysAgo(5),
  },
  {
    id: "p17",
    userId: "u_lina",
    text: "Reminder that 'users are confused' is not a finding. 'Users could not find the export button because it was behind a hover state' is a finding. #ux",
    likes: ["u_nadia", "u_sophie", "u_alice", "u_demo", "u_amara"],
    comments: [],
    at: daysAgo(6),
  },
  {
    id: "p18",
    userId: "u_diego",
    text: "Chess club tonight. I will lose to a 12-year-old again and I am at peace with it. #chess",
    likes: ["u_priya", "u_demo"],
    comments: [["u_priya", "The 12-year-old is the one running the edge model, right?", 60]],
    at: daysAgo(7),
  },
  {
    id: "p19",
    userId: "u_sophie",
    text: "Lyon in autumn. The old town turns the colour of a good croissant. #lyon #autumn",
    media: m("mesh", 17, "Autumn-coloured mesh gradient"),
    location: "Lyon, France",
    likes: ["u_alice", "u_lina", "u_nadia", "u_demo", "u_marcus"],
    comments: [],
    at: daysAgo(8),
  },
  {
    id: "p20",
    userId: "u_tom",
    text: "Replaced 400 lines of bash with 40 lines of Go. The bash worked, but nobody dared touch it. #devops #go",
    likes: ["u_marcus", "u_demo", "u_kwame"],
    comments: [["u_marcus", "Bash that nobody dares touch is load-bearing infrastructure.", 90]],
    at: daysAgo(9),
  },
  {
    id: "p21",
    userId: "u_amara",
    text: "Pair programmed with a junior dev today and learned two keyboard shortcuts I had never seen. Teaching goes both ways. #mentoring",
    likes: ["u_demo", "u_lina", "u_sophie"],
    comments: [],
    at: daysAgo(10),
  },
  {
    id: "p22",
    userId: "u_priya",
    text: "Conference talk accepted! Speaking about tiny models in March. Terrified and delighted in equal measure. #ml #speaking",
    media: m("rings", 23, "Rings artwork in green tones"),
    likes: ["u_diego", "u_nadia", "u_demo", "u_marcus", "u_alice", "u_tom"],
    comments: [["u_nadia", "You will be brilliant. Front row booked.", 30]],
    at: daysAgo(12),
  },
];

function buildUsers(): User[] {
  return seedUsers.map((u, i) => ({
    ...u,
    following: u.following ?? [],
    joinedAt: daysAgo(400 - i * 23),
  }));
}

function buildPosts(): Post[] {
  return seedPosts.map((p) => {
    const base = new Date(p.at).getTime();
    return {
      id: p.id,
      userId: p.userId,
      text: p.text,
      media: p.media,
      location: p.location,
      likes: p.likes,
      createdAt: p.at,
      comments: p.comments.map(([userId, text, min], i) => ({
        id: `${p.id}_c${i}`,
        userId,
        text,
        createdAt: new Date(base + min * 60_000).toISOString(),
      })),
    };
  });
}

function buildNotifications(): Notification[] {
  return [
    { id: "n1", type: "like", actorId: "u_alice", postId: "p6", createdAt: minutesAgo(12), read: false },
    { id: "n2", type: "comment", actorId: "u_amara", postId: "p6", text: "The transitions are so smooth. Framer Motion?", createdAt: minutesAgo(26), read: false },
    { id: "n3", type: "follow", actorId: "u_priya", createdAt: hoursAgo(1), read: false },
    { id: "n4", type: "like", actorId: "u_marcus", postId: "p6", createdAt: hoursAgo(3), read: true },
    { id: "n5", type: "mention", actorId: "u_kwame", postId: "p4", text: "Feed works. Likes work. Comments work.", createdAt: hoursAgo(7), read: true },
    { id: "n6", type: "follow", actorId: "u_amara", createdAt: daysAgo(1), read: true },
    { id: "n7", type: "like", actorId: "u_nadia", postId: "p16", createdAt: daysAgo(2), read: true },
  ];
}

export function createSeedState(): AppState {
  return {
    version: STATE_VERSION,
    users: buildUsers(),
    posts: buildPosts(),
    notifications: buildNotifications(),
    bookmarks: ["p3", "p11"],
    currentUserId: null,
    theme: "dark",
  };
}

/** Short replies that simulated users leave on new posts. */
export const SIMULATED_REPLIES = [
  "Love this.",
  "Great point, saving this for later.",
  "This is exactly what I needed to read today.",
  "Following along. Keep posting updates!",
  "Strong agree.",
  "Nice. How long did this take you?",
  "Bookmarked.",
];
