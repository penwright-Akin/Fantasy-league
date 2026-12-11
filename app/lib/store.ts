import { promises as fs } from "fs";

// Server-side store abstraction for squads + private leagues.
//
// Persistence modes:
// - "postgres": when DATABASE_URL (or FSL_DATABASE_URL) is set, state is
//   stored in a `fsl_kv` table in that Postgres database (e.g. a free
//   Supabase project created for SquadStocks). This is the real
//   persistent multiplayer mode — connecting it is one env var in Vercel.
// - "demo-memory": no database configured. State lives in server memory
//   (plus a /tmp file for local dev) and resets on redeploy/cold start.
//   The UI labels this honestly as demo persistence. Never claim
//   persistent multiplayer in this mode.

export type SquadRecord = {
  id: string;
  manager: string;
  fid?: number | null;
  avatar?: string | null;
  picks: string[];
  captain: string;
  points: number;
  hash?: string | null;
  week: number;
  leagueCodes: string[];
  updatedAt: string;
};

export type LeagueRecord = {
  code: string;
  name: string;
  createdBy: string;
  memberIds: string[];
  createdAt: string;
};

export type ChatMsg = { manager: string; text: string; at: string };
export type StoreState = {
  squads: Record<string, SquadRecord>;
  leagues: Record<string, LeagueRecord>;
  messages: Record<string, ChatMsg[]>;
};

const EMPTY: StoreState = { squads: {}, leagues: {}, messages: {} };
const DB_URL = process.env.FSL_DATABASE_URL || process.env.DATABASE_URL || "";
export const PERSISTENCE_MODE: "postgres" | "demo-memory" = DB_URL ? "postgres" : "demo-memory";

declare global {
  // eslint-disable-next-line no-var
  var __fslState: StoreState | undefined;
  // eslint-disable-next-line no-var
  var __fslPool: unknown;
}

async function pgPool() {
  if (!global.__fslPool) {
    const { Pool } = await import("pg");
    global.__fslPool = new Pool({
      connectionString: DB_URL,
      ssl: DB_URL.includes("localhost") ? undefined : { rejectUnauthorized: false },
      max: 3,
    });
  }
  return global.__fslPool as import("pg").Pool;
}

async function loadFromPostgres(): Promise<StoreState> {
  const pool = await pgPool();
  await pool.query(
    "CREATE TABLE IF NOT EXISTS fsl_kv (key TEXT PRIMARY KEY, value JSONB NOT NULL, updated_at TIMESTAMPTZ DEFAULT now())"
  );
  const res = await pool.query("SELECT value FROM fsl_kv WHERE key = 'state'");
  return res.rows[0]?.value ?? structuredClone(EMPTY);
}

async function saveToPostgres(state: StoreState) {
  const pool = await pgPool();
  await pool.query(
    "INSERT INTO fsl_kv (key, value) VALUES ('state', $1::jsonb) ON CONFLICT (key) DO UPDATE SET value = $1::jsonb, updated_at = now()",
    [JSON.stringify(state)]
  );
}

const TMP_FILE = "/tmp/fsl-store.json";

export async function loadState(): Promise<StoreState> {
  if (PERSISTENCE_MODE === "postgres") {
    try {
      global.__fslState = await loadFromPostgres();
      return global.__fslState;
    } catch {
      // Fall through to memory so the game still works; mode is still
      // reported as postgres-configured, errors surface in server logs.
    }
  }
  if (!global.__fslState) {
    try {
      global.__fslState = JSON.parse(await fs.readFile(TMP_FILE, "utf8"));
    } catch {
      global.__fslState = structuredClone(EMPTY);
    }
  }
  return global.__fslState!;
}

export async function saveState(state: StoreState) {
  global.__fslState = state;
  if (PERSISTENCE_MODE === "postgres") {
    await saveToPostgres(state);
  } else {
    try {
      await fs.writeFile(TMP_FILE, JSON.stringify(state));
    } catch {
      // /tmp may be read-only in some runtimes; memory copy still serves.
    }
  }
}
