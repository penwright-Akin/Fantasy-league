import { NextRequest, NextResponse } from "next/server";
import { loadState, saveState, PERSISTENCE_MODE, SquadRecord, ChatMsg } from "../../lib/store";

export const dynamic = "force-dynamic";

const COSTS: Record<string, number> = {
  NVDA: 28, COIN: 24, TSLA: 20, AAPL: 16, HOOD: 12,
  MSFT: 22, AMZN: 19, META: 21, GOOGL: 15, NFLX: 18,
};

function standings(state: Awaited<ReturnType<typeof loadState>>, code?: string | null) {
  let squads = Object.values(state.squads);
  if (code) {
    const league = state.leagues[code.toUpperCase()];
    if (!league) return null;
    squads = squads.filter((s) => league.memberIds.includes(s.id));
  }
  return squads
    .sort((a, b) => b.points - a.points)
    .map((s) => ({
      id: s.id, manager: s.manager, fid: s.fid ?? null, avatar: s.avatar ?? null,
      picks: s.picks, captain: s.captain, points: s.points, week: s.week,
    }));
}

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  const state = await loadState();
  const rows = standings(state, code);
  if (code && rows === null) {
    return NextResponse.json({ error: "League not found", persistence: PERSISTENCE_MODE }, { status: 404 });
  }
  const league = code ? state.leagues[code.toUpperCase()] : null;
  return NextResponse.json({
    persistence: PERSISTENCE_MODE,
    league: league ? { code: league.code, name: league.name, members: league.memberIds.length } : null,
    standings: rows,
    squadCount: Object.keys(state.squads).length,
    messages: code ? (state.messages[code.toUpperCase()] ?? []) : [],
  });
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  if (!body?.action) return NextResponse.json({ error: "Missing action" }, { status: 400 });
  const state = await loadState();

  if (body.action === "save-squad") {
    const { id, manager, fid, avatar, picks, captain, points, hash } = body;
    if (!id || typeof id !== "string" || id.length > 80) {
      return NextResponse.json({ error: "Invalid manager id" }, { status: 400 });
    }
    if (!Array.isArray(picks) || picks.length !== 5 || new Set(picks).size !== 5) {
      return NextResponse.json({ error: "Squad must have exactly 5 unique stocks" }, { status: 400 });
    }
    if (!picks.every((t: string) => t in COSTS)) {
      return NextResponse.json({ error: "Unknown ticker" }, { status: 400 });
    }
    const spent = picks.reduce((sum: number, t: string) => sum + COSTS[t], 0);
    if (spent > 100) return NextResponse.json({ error: "Over 100 budget" }, { status: 400 });
    if (!picks.includes(captain)) {
      return NextResponse.json({ error: "Captain must be in the squad" }, { status: 400 });
    }
    const existing = state.squads[id];
    const record: SquadRecord = {
      id,
      manager: String(manager || "Guest manager").slice(0, 40),
      fid: typeof fid === "number" ? fid : null,
      avatar: typeof avatar === "string" && avatar.startsWith("https://") ? avatar.slice(0, 300) : null,
      picks, captain,
      points: Number.isFinite(points) ? Math.round(points) : 0,
      hash: typeof hash === "string" ? hash.slice(0, 80) : existing?.hash ?? null,
      week: 1,
      leagueCodes: existing?.leagueCodes ?? [],
      updatedAt: new Date().toISOString(),
    };
    state.squads[id] = record;
    await saveState(state);
    return NextResponse.json({ ok: true, persistence: PERSISTENCE_MODE, standings: standings(state) });
  }

  if (body.action === "create-league") {
    const name = String(body.name || "").trim().slice(0, 40);
    const squadId = String(body.squadId || "");
    if (!name) return NextResponse.json({ error: "League name required" }, { status: 400 });
    if (!state.squads[squadId]) {
      return NextResponse.json({ error: "Lock a squad first, then create a league" }, { status: 400 });
    }
    let code = "";
    const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
    do {
      code = Array.from({ length: 6 }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join("");
    } while (state.leagues[code]);
    state.leagues[code] = {
      code, name, createdBy: squadId, memberIds: [squadId],
      createdAt: new Date().toISOString(),
    };
    state.squads[squadId].leagueCodes = Array.from(
      new Set([...(state.squads[squadId].leagueCodes ?? []), code])
    );
    await saveState(state);
    return NextResponse.json({
      ok: true, persistence: PERSISTENCE_MODE,
      league: { code, name, members: 1 }, standings: standings(state, code),
    });
  }

  if (body.action === "join-league") {
    const code = String(body.code || "").trim().toUpperCase();
    const squadId = String(body.squadId || "");
    const league = state.leagues[code];
    if (!league) return NextResponse.json({ error: "League code not found" }, { status: 404 });
    if (!state.squads[squadId]) {
      return NextResponse.json({ error: "Lock a squad first, then join a league" }, { status: 400 });
    }
    if (!league.memberIds.includes(squadId)) league.memberIds.push(squadId);
    state.squads[squadId].leagueCodes = Array.from(
      new Set([...(state.squads[squadId].leagueCodes ?? []), code])
    );
    await saveState(state);
    return NextResponse.json({
      ok: true, persistence: PERSISTENCE_MODE,
      league: { code: league.code, name: league.name, members: league.memberIds.length },
      standings: standings(state, code),
    });
  }

  if (body.action === "chat-send") {
    const code = String(body.code || "").trim().toUpperCase();
    const league = state.leagues[code];
    if (!league) return NextResponse.json({ error: "League not found" }, { status: 404 });
    const text = String(body.text || "").trim().slice(0, 140);
    if (!text) return NextResponse.json({ error: "Message is empty" }, { status: 400 });
    const msg: ChatMsg = { manager: String(body.manager || "Guest manager").slice(0, 40), text, at: new Date().toISOString() };
    state.messages[code] = [...(state.messages[code] ?? []), msg].slice(-50);
    await saveState(state);
    return NextResponse.json({ ok: true, persistence: PERSISTENCE_MODE, messages: state.messages[code] });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
