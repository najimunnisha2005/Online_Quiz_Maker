// LocalStorage-based store for QuizNova
export type User = {
  id: string;
  username: string;
  email: string;
  password: string; // demo only
  avatar: string;
  xp: number;
  level: number;
  streak: number;
  completed: string[]; // quiz ids
  history: { quizId: string; score: number; total: number; date: number; xpEarned: number }[];
  createdAt: number;
};

export type QuizQuestion = {
  id: string;
  text: string;
  options: string[];
  correct: number;
};

export type Quiz = {
  id: string;
  title: string;
  description: string;
  category: string;
  timer: number; // seconds per question
  points: number;
  duration: string;
  questions: QuizQuestion[];
  authorId: string;
  authorName: string;
  cover?: string;
  builtin?: boolean;
  createdAt: number;
};

const K_USERS = "qn_users";
const K_SESSION = "qn_session";
const K_QUIZZES = "qn_quizzes";
const K_SETTINGS = "qn_settings";

// Level system: cumulative XP thresholds for each level start
export const LEVEL_THRESHOLDS = [0, 100, 250, 500, 1000];
export function levelFromXp(xp: number): number {
  if (xp >= 1000) return 5 + Math.floor((xp - 1000) / 1000);
  let lvl = 1;
  for (let i = 0; i < LEVEL_THRESHOLDS.length; i++) {
    if (xp >= LEVEL_THRESHOLDS[i]) lvl = i + 1;
  }
  return lvl;
}
export function levelBounds(xp: number): { level: number; current: number; next: number } {
  const level = levelFromXp(xp);
  const current = level <= 5 ? LEVEL_THRESHOLDS[level - 1] : 1000 + (level - 5) * 1000;
  const next = level < 5 ? LEVEL_THRESHOLDS[level] : current + 1000;
  return { level, current, next };
}
export function xpForScore(score: number, total: number): number {
  if (total <= 0) return 0;
  const pct = (score / total) * 100;
  if (pct >= 100) return 50;
  if (pct >= 80) return 40;
  if (pct >= 60) return 30;
  if (pct >= 40) return 20;
  return 10;
}

const safe = <T,>(k: string, fallback: T): T => {
  if (typeof window === "undefined") return fallback;
  try { const v = localStorage.getItem(k); return v ? JSON.parse(v) as T : fallback; } catch { return fallback; }
};
const write = (k: string, v: unknown) => { if (typeof window !== "undefined") localStorage.setItem(k, JSON.stringify(v)); };

export const getUsers = (): User[] => safe(K_USERS, [] as User[]);
export const saveUsers = (u: User[]) => write(K_USERS, u);
export const getSessionId = (): string | null => safe<string | null>(K_SESSION, null);
export const setSessionId = (id: string | null) => write(K_SESSION, id);

export const getCurrentUser = (): User | null => {
  const id = getSessionId();
  if (!id) return null;
  return getUsers().find(u => u.id === id) ?? null;
};

export const updateUser = (patch: Partial<User>) => {
  const id = getSessionId();
  if (!id) return null;
  const users = getUsers();
  const idx = users.findIndex(u => u.id === id);
  if (idx === -1) return null;
  users[idx] = { ...users[idx], ...patch };
  saveUsers(users);
  return users[idx];
};

export const addXp = (amount: number, quizId: string, score: number, total: number) => {
  const id = getSessionId();
  if (!id) return null;
  const users = getUsers();
  const idx = users.findIndex(u => u.id === id);
  if (idx === -1) return null;
  const u = users[idx];
  const newXp = u.xp + amount;
  const newLevel = levelFromXp(newXp);
  const today = new Date().toDateString();
  const lastDay = u.history.length ? new Date(u.history[u.history.length - 1].date).toDateString() : "";
  const yesterday = new Date(Date.now() - 86400000).toDateString();
  const streak = lastDay === today ? Math.max(1, u.streak) : lastDay === yesterday ? u.streak + 1 : 1;
  users[idx] = {
    ...u,
    xp: newXp,
    level: newLevel,
    streak,
    completed: u.completed.includes(quizId) ? u.completed : [...u.completed, quizId],
    history: [...u.history, { quizId, score, total, date: Date.now(), xpEarned: amount }].slice(-50),
  };
  saveUsers(users);
  try { window.dispatchEvent(new Event("qn:userchange")); } catch {}
  return users[idx];
};

// Quizzes
export const builtinQuizzes: Quiz[] = [
  {
    id: "q-quantum",
    title: "Quantum Web Systems",
    description: "Explore next-generation web technologies, scalable architectures, and futuristic digital ecosystems.",
    category: "Technology", timer: 30, points: 10, duration: "20 Minutes",
    authorId: "system", authorName: "QuizNova", builtin: true, createdAt: Date.now(),
    questions: [
      { id: "1", text: "Which protocol enables real-time bidirectional web communication?", options: ["HTTP", "WebSockets", "FTP", "SMTP"], correct: 1 },
      { id: "2", text: "What does CDN stand for?", options: ["Code Data Net", "Content Delivery Network", "Central Data Node", "Cloud Domain Name"], correct: 1 },
      { id: "3", text: "Which is a serverless edge runtime?", options: ["Cloudflare Workers", "Apache", "MySQL", "nginx"], correct: 0 },
      { id: "4", text: "HTTP/3 is built on top of?", options: ["TCP", "QUIC", "UDP only", "WebRTC"], correct: 1 },
      { id: "5", text: "Which is a JS runtime for the edge?", options: ["Bun", "Deno", "Node", "All of the above"], correct: 3 },
    ],
  },
  {
    id: "q-neural",
    title: "Neural Intelligence Lab",
    description: "Dive into artificial intelligence, deep learning models, and smart automation systems.",
    category: "Artificial Intelligence", timer: 30, points: 8, duration: "18 Minutes",
    authorId: "system", authorName: "QuizNova", builtin: true, createdAt: Date.now(),
    questions: [
      { id: "1", text: "Which architecture powers most modern LLMs?", options: ["RNN", "Transformer", "CNN", "SVM"], correct: 1 },
      { id: "2", text: "Backpropagation is used to?", options: ["Compress data", "Update weights via gradients", "Render graphics", "Sort arrays"], correct: 1 },
      { id: "3", text: "ReLU activation outputs?", options: ["max(0, x)", "1 / (1+e^-x)", "tanh(x)", "x^2"], correct: 0 },
      { id: "4", text: "Overfitting is reduced by?", options: ["More parameters", "Dropout & regularization", "Higher learning rate", "Smaller datasets"], correct: 1 },
      { id: "5", text: "Which model family is used for image generation?", options: ["Diffusion models", "Decision trees", "Linear regression", "K-means"], correct: 0 },
    ],
  },
  {
    id: "q-empire",
    title: "Digital Empire Strategy",
    description: "Learn startup growth tactics, digital branding, product launches, and business innovation.",
    category: "Business", timer: 30, points: 7, duration: "15 Minutes",
    authorId: "system", authorName: "QuizNova", builtin: true, createdAt: Date.now(),
    questions: [
      { id: "1", text: "PMF stands for?", options: ["Public Market Fund", "Product-Market Fit", "Project Management Framework", "Profit Margin Factor"], correct: 1 },
      { id: "2", text: "A North Star Metric should be?", options: ["A vanity metric", "Tied to user value", "Hidden from team", "Revenue only"], correct: 1 },
      { id: "3", text: "MVP focuses on?", options: ["Maximum features", "Validated learning fast", "Perfect design", "Late launch"], correct: 1 },
      { id: "4", text: "CAC stands for?", options: ["Customer Acquisition Cost", "Customer Account Code", "Channel Access Control", "Cost Adjusted Capital"], correct: 0 },
      { id: "5", text: "A good retention curve should?", options: ["Drop to zero", "Flatten over time", "Spike then crash", "Stay random"], correct: 1 },
    ],
  },
  {
    id: "q-js",
    title: "JavaScript Velocity",
    description: "Master asynchronous programming, DOM manipulation, ES6 concepts, and advanced frontend logic.",
    category: "Programming", timer: 25, points: 10, duration: "22 Minutes",
    authorId: "system", authorName: "QuizNova", builtin: true, createdAt: Date.now(),
    questions: [
      { id: "1", text: "typeof null returns?", options: ["'null'", "'object'", "'undefined'", "'number'"], correct: 1 },
      { id: "2", text: "Promise.all rejects when?", options: ["All resolve", "Any rejects", "First resolves", "Never"], correct: 1 },
      { id: "3", text: "let vs var difference?", options: ["No difference", "let is block-scoped", "var is faster", "let is global"], correct: 1 },
      { id: "4", text: "Which method does NOT mutate?", options: ["push", "splice", "map", "sort"], correct: 2 },
      { id: "5", text: "async functions always return?", options: ["A Promise", "undefined", "A generator", "A callback"], correct: 0 },
    ],
  },
  {
    id: "q-ts",
    title: "TypeForge Advanced Coding",
    description: "Understand TypeScript generics, interfaces, scalable typing systems, and clean architecture.",
    category: "Development", timer: 30, points: 9, duration: "20 Minutes",
    authorId: "system", authorName: "QuizNova", builtin: true, createdAt: Date.now(),
    questions: [
      { id: "1", text: "Which utility makes all props optional?", options: ["Required<T>", "Partial<T>", "Pick<T,K>", "Readonly<T>"], correct: 1 },
      { id: "2", text: "Generics provide?", options: ["Runtime checks", "Reusable type parameters", "Faster code", "Smaller bundles"], correct: 1 },
      { id: "3", text: "unknown vs any?", options: ["Same thing", "unknown is type-safe", "any is safer", "unknown is faster"], correct: 1 },
      { id: "4", text: "Which keyword merges interface declarations?", options: ["interface", "type", "class", "enum"], correct: 0 },
      { id: "5", text: "Readonly<T> makes properties?", options: ["Optional", "Immutable", "Nullable", "Public"], correct: 1 },
    ],
  },
  {
    id: "q-cyber",
    title: "Cyber Matrix Defense",
    description: "Learn ethical hacking, data protection, cyber attacks, and advanced digital security concepts.",
    category: "Cybersecurity", timer: 30, points: 8, duration: "17 Minutes",
    authorId: "system", authorName: "QuizNova", builtin: true, createdAt: Date.now(),
    questions: [
      { id: "1", text: "XSS stands for?", options: ["Extra Style Sheet", "Cross-Site Scripting", "Extended Server Stack", "X-Secure Socket"], correct: 1 },
      { id: "2", text: "Hashing differs from encryption because?", options: ["It's reversible", "It's one-way", "It's faster always", "It uses keys"], correct: 1 },
      { id: "3", text: "MFA improves security by?", options: ["Adding extra factor", "Removing passwords", "Slowing logins", "Caching tokens"], correct: 0 },
      { id: "4", text: "SQL injection is prevented by?", options: ["Parameterized queries", "Plain string concat", "Disabling logs", "Bigger DB"], correct: 0 },
      { id: "5", text: "TLS primarily provides?", options: ["Compression", "Encryption in transit", "DB indexing", "DNS routing"], correct: 1 },
    ],
  },
];

export const getQuizzes = (): Quiz[] => {
  const custom = safe<Quiz[]>(K_QUIZZES, []);
  return [...builtinQuizzes, ...custom];
};
export const getCustomQuizzes = (): Quiz[] => safe<Quiz[]>(K_QUIZZES, []);
export const saveQuiz = (q: Quiz) => {
  const list = getCustomQuizzes();
  write(K_QUIZZES, [...list, q]);
};
export const deleteQuiz = (id: string) => {
  const list = getCustomQuizzes().filter(q => q.id !== id);
  write(K_QUIZZES, list);
};
export const getQuizById = (id: string) => getQuizzes().find(q => q.id === id);

// Settings
export type Settings = { notifications: boolean; theme: "dark" | "light" };
export const getSettings = (): Settings => safe(K_SETTINGS, { notifications: true, theme: "dark" });
export const saveSettings = (s: Settings) => write(K_SETTINGS, s);

// Auth
export const signup = (username: string, email: string, password: string): { ok: true; user: User } | { ok: false; error: string } => {
  if (!username || !email || !password) return { ok: false, error: "All fields are required" };
  if (!/^\S+@\S+\.\S+$/.test(email)) return { ok: false, error: "Invalid email" };
  if (password.length < 6) return { ok: false, error: "Password must be at least 6 characters" };
  const users = getUsers();
  if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) return { ok: false, error: "Email already registered" };
  const user: User = {
    id: crypto.randomUUID(), username, email, password,
    avatar: "🚀", xp: 0, level: 1, streak: 0, completed: [], history: [], createdAt: Date.now(),
  };
  saveUsers([...users, user]);
  setSessionId(user.id);
  return { ok: true, user };
};

export const login = (email: string, password: string): { ok: true; user: User } | { ok: false; error: string } => {
  const u = getUsers().find(x => x.email.toLowerCase() === email.toLowerCase() && x.password === password);
  if (!u) return { ok: false, error: "Invalid email or password" };
  setSessionId(u.id);
  return { ok: true, user: u };
};

export const logout = () => setSessionId(null);
