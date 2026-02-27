// Mock API — simulates HTTP requests with artificial delay
// JWT is generated client-side (Unicode-safe base64url)

export interface User {
  id: number;
  name: string;
  email: string;
}

export interface Product {
  id: number;
  name: string;
  price: number;
  image: string;
}

export interface LoginPayload {
  login: string;
  password: string;
}

export interface LoginResponse {
  user: User;
  accessToken: string;
}

export type ProductInput = Omit<Product, "id">;

// ── Helpers ───────────────────────────────────────────────
const delay = (ms = 600): Promise<void> =>
  new Promise((r) => setTimeout(r, ms));

function b64url(obj: unknown): string {
  const bytes = new TextEncoder().encode(JSON.stringify(obj));
  const binary = Array.from(bytes, (b) => String.fromCharCode(b)).join("");
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");
}

function fromB64url(str: string): unknown {
  const binary = atob(str.replace(/-/g, "+").replace(/_/g, "/"));
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
}

// ── JWT ───────────────────────────────────────────────────
interface JWTPayload {
  sub: number;
  exp: number;
  iat: number;
  [key: string]: unknown;
}

function createJWT(payload: Omit<JWTPayload, "iat" | "exp">): string {
  const header = b64url({ alg: "HS256", typ: "JWT" });
  const body = b64url({
    ...payload,
    iat: Date.now(),
    exp: Date.now() + 3_600_000,
  });
  const sig = b64url({ sig: "mock_secret" });
  return `${header}.${body}.${sig}`;
}

export function parseJWT(token: string): JWTPayload | null {
  try {
    return fromB64url(token.split(".")[1]) as JWTPayload;
  } catch {
    return null;
  }
}

export function isTokenValid(token: string | null): boolean {
  if (!token) return false;
  const payload = parseJWT(token);
  return !!payload && payload.exp > Date.now();
}

// ── Auth ──────────────────────────────────────────────────
interface StoredUser extends User {
  login: string;
  password: string;
}

const USERS: StoredUser[] = [
  {
    id: 1,
    login: "admin",
    password: "admin123",
    name: "Administrator",
    email: "admin@example.com",
  },
];

export async function apiLogin({
  login,
  password,
}: LoginPayload): Promise<LoginResponse> {
  await delay(800);
  const found = USERS.find((u) => u.login === login && u.password === password);
  if (!found) throw { status: 401, message: "Invalid login or password" };
  const { login: _l, password: _p, ...user } = found;
  const accessToken = createJWT({ sub: user.id, email: user.email });
  return { user, accessToken };
}

const IMAGES = [
  "https://static01.galaxus.com/productimages/6/3/3/8/8/4/3/0/3/4/4/4/1/2/5/0/0/6/9/2142f407-1109-46d4-95ed-955e2152bab0.jpg_sea.jpeg",
  "https://api.lego.me/medias/LEGO-ALL-ENG-HP-16Feb26-Bestsellers-Quicklinks.jpg?context=bWFzdGVyfGltYWdlc3wxMTY2MDF8aW1hZ2UvanBlZ3xhREJtTDJneU5pOHhNell3TVRnNU5UVXhOREUwTWk5TVJVZFBMVUZNVEMxRlRrY3RTRkF0TVRaR1pXSXlOaTFDWlhOMGMyVnNiR1Z5Y3kxUmRXbGphMnhwYm10ekxtcHdad3w4ZTMxNDNhNjQyZDc1OGFmYzMxOTllMDMzMTVlOGMwZjY5ZDZlNDUwN2YwNGY0NGFlY2E0OTkzODQ4NjA2NDY2",
  "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRTaNmO8t34rzK1T3-Z0ZmZHM2Q1yIf2AHMZg&s",
  "https://static01.galaxus.com/productimages/6/3/3/8/8/4/3/0/3/4/4/4/1/2/5/0/0/6/9/2142f407-1109-46d4-95ed-955e2152bab0.jpg_sea.jpeg",
  "https://api.lego.me/medias/LEGO-ALL-ENG-HP-16Feb26-Bestsellers-Quicklinks.jpg?context=bWFzdGVyfGltYWdlc3wxMTY2MDF8aW1hZ2UvanBlZ3xhREJtTDJneU5pOHhNell3TVRnNU5UVXhOREUwTWk5TVJVZFBMVUZNVEMxRlRrY3RTRkF0TVRaR1pXSXlOaTFDWlhOMGMyVnNiR1Z5Y3kxUmRXbGphMnhwYm10ekxtcHdad3w4ZTMxNDNhNjQyZDc1OGFmYzMxOTllMDMzMTVlOGMwZjY5ZDZlNDUwN2YwNGY0NGFlY2E0OTkzODQ4NjA2NDY2",
  "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRTaNmO8t34rzK1T3-Z0ZmZHM2Q1yIf2AHMZg&s",
];

let products: Product[] = [
  { id: 1, name: "Cubrix City Police Station", price: 99, image: IMAGES[0] },
  {
    id: 2,
    name: "Cubrix Technic Bugatti Chiron",
    price: 349,
    image: IMAGES[1],
  },
  {
    id: 3,
    name: "Cubrix Star Wars X-Wing Fighter",
    price: 119,
    image: IMAGES[2],
  },
  { id: 4, name: "Cubrix Creator Pirate Ship", price: 129, image: IMAGES[3] },
  { id: 5, name: "Cubrix Harry Potter Hogwarts", price: 159, image: IMAGES[4] },
  { id: 6, name: "Cubrix Ninjago Dragon", price: 79, image: IMAGES[5] },
];
let nextId = products.length + 1;

function requireAuth(token: string | null): void {
  if (!isTokenValid(token)) throw { status: 401, message: "Unauthorized" };
}

export async function apiGetProducts(token: string | null): Promise<Product[]> {
  requireAuth(token);
  await delay(500);
  return [...products];
}

export async function apiCreateProduct(
  token: string | null,
  data: ProductInput,
): Promise<Product> {
  requireAuth(token);
  await delay(600);
  const product: Product = { id: nextId++, ...data };
  products.push(product);
  return product;
}

export async function apiUpdateProduct(
  token: string | null,
  id: number,
  data: Partial<ProductInput>,
): Promise<Product> {
  requireAuth(token);
  await delay(600);
  const idx = products.findIndex((p) => p.id === id);
  if (idx === -1) throw { status: 404, message: "Product not found" };
  products[idx] = { ...products[idx], ...data };
  return products[idx];
}

export async function apiDeleteProduct(
  token: string | null,
  id: number,
): Promise<void> {
  requireAuth(token);
  await delay(400);
  const idx = products.findIndex((p) => p.id === id);
  if (idx === -1) throw { status: 404, message: "Product not found" };
  products.splice(idx, 1);
}
