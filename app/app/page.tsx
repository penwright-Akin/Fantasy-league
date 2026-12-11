"use client";

import { useEffect, useMemo, useState } from "react";

type Tab = "Draft" | "Squad" | "League" | "Coach";
type Quote = { price: number; changePct: number; spark: number[] };
type Stock = { ticker: string; name: string; sector: string; cost: number };

const STOCKS: Stock[] = [
  { ticker: "NVDA", name: "NVIDIA", sector: "AI chips", cost: 28 },
  { ticker: "COIN", name: "Coinbase", sector: "Crypto exchange", cost: 24 },
  { ticker: "TSLA", name: "Tesla", sector: "EVs", cost: 20 },
  { ticker: "AAPL", name: "Apple", sector: "Consumer tech", cost: 16 },
  { ticker: "HOOD", name: "Robinhood", sector: "Fintech", cost: 12 },
  { ticker: "MSFT", name: "Microsoft", sector: "Software & AI", cost: 22 },
  { ticker: "AMZN", name: "Amazon", sector: "E-commerce & cloud", cost: 19 },
  { ticker: "META", name: "Meta", sector: "Social & ads", cost: 21 },
  { ticker: "GOOGL", name: "Alphabet", sector: "Search & AI", cost: 15 },
  { ticker: "NFLX", name: "Netflix", sector: "Streaming", cost: 18 },
];
const BY_TICKER = Object.fromEntries(STOCKS.map((s) => [s.ticker, s]));
const BUDGET = 100;
const SQUAD_SIZE = 5;

// Shown only until/unless the live quote API answers; always labelled example.
const EXAMPLE_QUOTES: Record<string, Quote> = {
  NVDA: { price: 132.45, changePct: 2.1, spark: [124, 126, 125, 128, 130, 129, 132.45] },
  COIN: { price: 224.18, changePct: -0.8, spark: [232, 230, 228, 229, 226, 225, 224.18] },
  TSLA: { price: 215.6, changePct: 1.4, spark: [206, 208, 210, 209, 212, 214, 215.6] },
  AAPL: { price: 189.32, changePct: 0.6, spark: [185, 186, 185.5, 187, 188, 188.4, 189.32] },
  HOOD: { price: 18.72, changePct: -1.2, spark: [19.6, 19.4, 19.2, 19.3, 19.0, 18.9, 18.72] },
  MSFT: { price: 428.1, changePct: 0.9, spark: [418, 420, 422, 421, 424, 426, 428.1] },
  AMZN: { price: 197.4, changePct: 1.1, spark: [191, 193, 192, 194, 195, 196, 197.4] },
  META: { price: 512.3, changePct: -0.4, spark: [520, 518, 516, 517, 514, 513, 512.3] },
  GOOGL: { price: 164.8, changePct: 0.3, spark: [162, 163, 162.5, 163.4, 164, 164.2, 164.8] },
  NFLX: { price: 762.5, changePct: 1.8, spark: [738, 744, 742, 750, 755, 758, 762.5] },
};

// Demo league rivals — clearly labelled demo in the UI. The user's own row is real.
const DEMO_LEAGUE = [
  { name: "@lexdrafts", captain: "NVDA", points: 86 },
  { name: "@stonkcoach", captain: "COIN", points: 74 },
  { name: "@bullrun", captain: "TSLA", points: 63 },
  { name: "@capitan_crypto", captain: "HOOD", points: 51 },
  { name: "@quantqueen", captain: "MSFT", points: 42 },
  { name: "@hodlerjoe", captain: "AAPL", points: 30 },
];

type Identity = { name: string; fid: number | null; avatar: string | null; source: "farcaster" | "guest" };
type BackendRow = { id: string; manager: string; fid: number | null; avatar: string | null; picks: string[]; captain: string; points: number };
type PrivateLeague = { code: string; name: string; members: number };
type Challenger = { manager: string; picks: string[]; captain: string; points: number | null };

const BADGES: { id: string; label: string; hint: string }[] = [
  { id: "first-draft", label: "First Draft", hint: "Draft a full squad of 5" },
  { id: "captain-master", label: "Captain Master", hint: "Captain finishes green" },
  { id: "meme-voter", label: "Meme Voter", hint: "Vote in Meme Battle" },
  { id: "league-creator", label: "League Creator", hint: "Create a private league" },
  { id: "challenger", label: "Challenger", hint: "Share a Beat-my-squad link" },
  { id: "streak-3", label: "3-Day Streak", hint: "Check in 3 days running" },
];

const pointsFor = (q: Quote, isCaptain: boolean) => Math.round(q.changePct * 10) * (isCaptain ? 2 : 1);
const fmtPct = (v: number) => `${v >= 0 ? "+" : ""}${v.toFixed(1)}%`;
const fmtPrice = (v: number) => `$${v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function Sparkline({ data, up }: { data: number[]; up: boolean }) {
  const w = 120, h = 34, pad = 3;
  const min = Math.min(...data), max = Math.max(...data), range = max - min || 1;
  const pts = data.map((v, i) => `${pad + (i * (w - pad * 2)) / (data.length - 1)},${h - pad - ((v - min) / range) * (h - pad * 2)}`).join(" ");
  const color = up ? "#25b35f" : "#ff6b6b";
  return (
    <svg className="spark" width="100%" height={h} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-hidden="true">
      <polyline points={pts} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Trophy({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="tg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f4fbf5" /><stop offset=".55" stopColor="#e8b84b" /><stop offset="1" stopColor="#e8b84b" />
        </linearGradient>
      </defs>
      <path d="M18 8h28v6c0 11-6 19-13 21v7h7v6H24v-6h7v-7C24 33 18 25 18 14V8z" fill="url(#tg)" />
      <path d="M18 13C11 13 7 17 7 22c0 7 6 12 14 13l-1-6c-4-1-7-4-7-7 0-3 2-4 5-4zM46 13c7 0 11 4 11 9 0 7-6 12-14 13l1-6c4-1 7-4 7-7 0-3-2-4-5-4z" fill="url(#tg)" />
      <polyline points="25,29 30,23 34,26 39,18" fill="none" stroke="#041c0f" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="20" y="52" width="24" height="5" rx="2" fill="url(#tg)" />
    </svg>
  );
}

function CoachMascot() {
  return (
    <svg width="78" height="78" viewBox="0 0 100 100" aria-hidden="true">
      <ellipse cx="50" cy="88" rx="30" ry="7" fill="color-mix(in srgb,var(--gold-dark) 40%,transparent)" />
      <path d="M22 78c2-16 13-24 28-24s26 8 28 24z" fill="#25b35f" stroke="#e8b84b" strokeWidth="2.5" />
      <circle cx="50" cy="42" r="24" fill="#f4fbf5" stroke="#e8b84b" strokeWidth="2.5" />
      <path d="M25 38a25 25 0 0 1 50 0z" fill="#041c0f" stroke="#e8b84b" strokeWidth="2.5" />
      <rect x="20" y="36" width="60" height="7" rx="3.5" fill="#041c0f" stroke="#e8b84b" strokeWidth="2" />
      <text x="50" y="33" textAnchor="middle" fontFamily="Georgia,serif" fontSize="13" fontWeight="bold" fill="#f4fbf5">FSL</text>
      <circle cx="41" cy="47" r="3.2" fill="#041c0f" /><circle cx="59" cy="47" r="3.2" fill="#041c0f" />
      <path d="M42 57q8 6 16 0" fill="none" stroke="#041c0f" strokeWidth="3" strokeLinecap="round" />
      <circle cx="33" cy="54" r="4" fill="#ff6b6b" opacity=".8" /><circle cx="67" cy="54" r="4" fill="#ff6b6b" opacity=".8" />
      <path d="M38 78l12-9 12 9" fill="none" stroke="#f4fbf5" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

const TAB_ICONS: Record<Tab, JSX.Element> = {
  Draft: (
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><rect x="4" y="3" width="16" height="18" rx="3" /><path d="M8 15l3-4 2.5 2.5L16 9" /></svg>
  ),
  Squad: (
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><circle cx="12" cy="8" r="3.6" /><path d="M4.5 20c1.4-3.6 4.2-5.4 7.5-5.4s6.1 1.8 7.5 5.4" /></svg>
  ),
  League: (
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 4h10v5a5 5 0 0 1-10 0V4z" /><path d="M7 6H4a3 3 0 0 0 3.4 3M17 6h3a3 3 0 0 1-3.4 3M12 14v3M8.5 20h7M10 17h4v3h-4z" /></svg>
  ),
  Coach: (
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a8 8 0 0 1-8 8H4l2.3-2.9A8 8 0 1 1 21 12z" /><path d="M8.5 11h.01M12 11h.01M15.5 11h.01" strokeWidth="3" /></svg>
  ),
};

export default function Home() {
  const [tab, setTab] = useState<Tab>("Draft");
  const [picks, setPicks] = useState<string[]>([]);
  const [captain, setCaptain] = useState<string | null>(null);
  const [lockedHash, setLockedHash] = useState<string | null>(null);
  const [lockedAt, setLockedAt] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [quotes, setQuotes] = useState<Record<string, Quote>>(EXAMPLE_QUOTES);
  const [priceSource, setPriceSource] = useState<"live" | "partial" | "example">("example");
  const [vote, setVote] = useState<"NVDA" | "TSLA" | null>(null);
  const [copied, setCopied] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [identity, setIdentity] = useState<Identity>({ name: "Guest manager", fid: null, avatar: null, source: "guest" });
  const [managerId, setManagerId] = useState<string>("");
  const [backendRows, setBackendRows] = useState<BackendRow[]>([]);
  const [persistence, setPersistence] = useState<string>("demo-memory");
  const [challenger, setChallenger] = useState<Challenger | null>(null);
  const [myLeagues, setMyLeagues] = useState<PrivateLeague[]>([]);
  const [activeLeague, setActiveLeague] = useState<PrivateLeague | null>(null);
  const [leagueRows, setLeagueRows] = useState<BackendRow[]>([]);
  const [leagueName, setLeagueName] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [leagueMsg, setLeagueMsg] = useState<string | null>(null);
  const [streak, setStreak] = useState(0);
  const [badges, setBadges] = useState<string[]>([]);
  const [inviteCopied, setInviteCopied] = useState(false);
  const [badgeClaimed, setBadgeClaimed] = useState(false);
  const [showVs, setShowVs] = useState(false);
  const [vsCopied, setVsCopied] = useState(false);
  const [swapOut, setSwapOut] = useState<string | null>(null);
  const [swapIn, setSwapIn] = useState<string | null>(null);
  const [swapUsed, setSwapUsed] = useState(false);
  const [alertsOn, setAlertsOn] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [chatMsgs, setChatMsgs] = useState<{ manager: string; text: string; at: string }[]>([]);
  const [chatText, setChatText] = useState("");

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("fsl-squad") || "null");
      if (saved) {
        setPicks(Array.isArray(saved.picks) ? saved.picks.filter((t: string) => BY_TICKER[t]) : []);
        setCaptain(saved.captain ?? null);
        setLockedHash(saved.hash ?? null);
        setLockedAt(saved.lockedAt ?? null);
      }
      const v = localStorage.getItem("fsl-vote");
      if (v === "NVDA" || v === "TSLA") setVote(v);
    } catch { /* fresh start */ }
    // Manager identity: guest fallback, upgraded by Farcaster SDK below.
    let mid = localStorage.getItem("fsl-manager-id");
    if (!mid) {
      mid = `guest-${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;
      localStorage.setItem("fsl-manager-id", mid);
    }
    setManagerId(mid);
    const savedName = localStorage.getItem("fsl-manager-name");
    if (savedName) setIdentity((prev) => ({ ...prev, name: savedName }));
    try {
      const leagues = JSON.parse(localStorage.getItem("fsl-my-leagues") || "[]");
      if (Array.isArray(leagues)) setMyLeagues(leagues);
    } catch { /* ignore */ }
    try { if (localStorage.getItem("fsl-swap-week1")) setSwapUsed(true); } catch {}
    try { if (localStorage.getItem("fsl-alerts-on") === "1") setAlertsOn(true); } catch {}
    // Daily check-in streak + badges.
    try {
      const prof = JSON.parse(localStorage.getItem("fsl-profile") || "{}");
      const today = new Date().toDateString();
      const yesterday = new Date(Date.now() - 86400000).toDateString();
      let nextStreak = prof.streak ?? 0;
      if (prof.lastCheckIn !== today) {
        nextStreak = prof.lastCheckIn === yesterday ? nextStreak + 1 : 1;
      }
      const nextBadges: string[] = Array.isArray(prof.badges) ? prof.badges : [];
      if (nextStreak >= 3 && !nextBadges.includes("streak-3")) nextBadges.push("streak-3");
      setStreak(nextStreak);
      setBadges(nextBadges);
      localStorage.setItem("fsl-profile", JSON.stringify({ lastCheckIn: today, streak: nextStreak, badges: nextBadges }));
    } catch { /* ignore */ }
    // Invite/challenge link params.
    try {
      const params = new URLSearchParams(window.location.search);
      const cPicks = (params.get("challenge") || "").split(",").filter((t) => BY_TICKER[t]);
      const cCaptain = params.get("captain") || "";
      if (cPicks.length === SQUAD_SIZE && cPicks.includes(cCaptain)) {
        const c: Challenger = {
          manager: (params.get("manager") || "A rival manager").slice(0, 40),
          picks: cPicks,
          captain: cCaptain,
          points: params.get("pts") ? Number(params.get("pts")) : null,
        };
        setChallenger(c);
        localStorage.setItem("fsl-challenge", JSON.stringify(c));
        setTab("League");
        setShowVs(true);
      } else {
        const savedChallenge = JSON.parse(localStorage.getItem("fsl-challenge") || "null");
        if (savedChallenge && Array.isArray(savedChallenge.picks) && savedChallenge.picks.length === SQUAD_SIZE
            && savedChallenge.picks.every((t: string) => BY_TICKER[t]) && savedChallenge.picks.includes(savedChallenge.captain)) {
          setChallenger(savedChallenge);
        }
      }
    } catch { /* ignore */ }
    setHydrated(true);
    // Farcaster Mini App identity when inside Warpcast/Farcaster.
    import("@farcaster/miniapp-sdk")
      .then(async ({ sdk }) => {
        try {
          const ctx = await Promise.race([
            sdk.context,
            new Promise<never>((_, reject) => setTimeout(reject, 2500)),
          ]);
          if (ctx?.user?.fid) {
            setIdentity({
              name: ctx.user.username ? `@${ctx.user.username}` : ctx.user.displayName || `fid ${ctx.user.fid}`,
              fid: ctx.user.fid,
              avatar: ctx.user.pfpUrl ?? null,
              source: "farcaster",
            });
            setManagerId(`fid-${ctx.user.fid}`);
          }
          await sdk.actions.ready().catch(() => {});
        } catch { /* guest mode outside Farcaster */ }
      })
      .catch(() => {});
    // Backend standings.
    fetch("/api/league")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data?.standings)) setBackendRows(data.standings);
        if (data?.persistence) setPersistence(data.persistence);
      })
      .catch(() => {});
    fetch("/api/prices")
      .then((r) => r.json())
      .then((data) => {
        if (data?.quotes) {
          setQuotes(data.quotes);
          setPriceSource(data.source === "live" ? "live" : data.source === "partial" ? "partial" : "example");
        }
      })
      .catch(() => setPriceSource("example"));
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem("fsl-squad", JSON.stringify({ picks, captain, hash: lockedHash, lockedAt }));
  }, [picks, captain, lockedHash, lockedAt, hydrated]);

  const spent = picks.reduce((sum, t) => sum + BY_TICKER[t].cost, 0);
  const remaining = BUDGET - spent;
  const squadPoints = picks.reduce((sum, t) => sum + pointsFor(quotes[t], t === captain), 0);
  const isValid = picks.length === SQUAD_SIZE && spent <= BUDGET && !!captain;
  // Daily quest: one stock a day, deterministic by date. +20 if it's in your squad and green.
  const questTicker = STOCKS[Math.floor(Date.now() / 86400000) % STOCKS.length].ticker;
  const questEarned = picks.includes(questTicker) && quotes[questTicker].changePct > 0;
  const questBonus = questEarned ? 20 : 0;
  // Price alerts: any pick moving >=5% either way (local, on this device).
  const priceAlerts = alertsOn ? picks.filter((t) => Math.abs(quotes[t].changePct) >= 5) : [];
  // Season rotation: Week 1 ends Sunday, Week 2 starts next Monday.
  const weekEnd = (() => { const d = new Date(); const add = (7 - d.getDay()) % 7 || 7; d.setDate(d.getDate() + add); return d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "short" }); })();
  const weekStart = (() => { const d = new Date(); const add = ((8 - d.getDay()) % 7) || 7; d.setDate(d.getDate() + add); return d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "short" }); })();
  async function refreshStandings() {
    setRefreshing(true);
    try { const r = await fetch("/api/league"); const d = await r.json(); if (Array.isArray(d?.standings)) setBackendRows(d.standings); if (d?.persistence) setPersistence(d.persistence); } catch {}
    setRefreshing(false);
  }
  async function sendChat() {
    if (!activeLeague || !chatText.trim()) return;
    try {
      const r = await fetch("/api/league", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "chat-send", code: activeLeague.code, manager: identity.name, text: chatText }) });
      const d = await r.json(); if (Array.isArray(d?.messages)) setChatMsgs(d.messages); setChatText("");
    } catch {}
  }
  function doSwap() {
    if (!swapOut || !swapIn || swapUsed) return;
    if (spent - BY_TICKER[swapOut].cost + BY_TICKER[swapIn].cost > BUDGET) { setMessage(`${swapIn} costs too much after swapping out ${swapOut}. Pick a cheaper stock.`); return; }
    const next = picks.map((t) => (t === swapOut ? swapIn : t));
    setPicks(next);
    if (captain === swapOut) setCaptain(swapIn);
    setLockedHash(null); setLockedAt(null); setSwapUsed(true);
    try { localStorage.setItem("fsl-swap-week1", "1"); } catch {}
    setSwapOut(null); setSwapIn(null); setMessage(`Swapped ${swapOut} out, ${swapIn} in. Lock your squad again to confirm.`);
  }

  const league = useMemo(() => {
    // Real squads saved via the backend API, plus clearly-labelled demo rivals.
    const real = backendRows
      .filter((r) => r.id !== managerId)
      .map((r) => ({ name: r.manager, captain: r.captain, points: r.points, you: false, avatar: r.avatar }));
    const rows: { name: string; captain: string; points: number; you: boolean; avatar?: string | null }[] = [
      ...DEMO_LEAGUE.map((r) => ({ ...r, you: false, avatar: null })),
      ...real,
    ];
    if (picks.length === SQUAD_SIZE && captain) {
      rows.push({ name: identity.name, captain, points: squadPoints, you: true, avatar: identity.avatar });
    }
    return rows.sort((a, b) => b.points - a.points);
  }, [picks, captain, squadPoints, backendRows, managerId, identity]);
  const yourRank = league.findIndex((r) => r.you) + 1;
  const seasonWinner = league.length > 0 ? league[0] : null;

  function awardBadge(id: string) {
    setBadges((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      try {
        const prof = JSON.parse(localStorage.getItem("fsl-profile") || "{}");
        localStorage.setItem("fsl-profile", JSON.stringify({ ...prof, badges: next, streak }));
      } catch { /* ignore */ }
      return next;
    });
  }

  // Save squad to backend whenever a full valid squad exists / points move.
  useEffect(() => {
    if (!hydrated || !managerId || picks.length !== SQUAD_SIZE || !captain) return;
    awardBadge("first-draft");
    if (quotes[captain].changePct > 0) awardBadge("captain-master");
    const t = setTimeout(() => {
      fetch("/api/league", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "save-squad", id: managerId, manager: identity.name,
          fid: identity.fid, avatar: identity.avatar,
          picks, captain, points: squadPoints, hash: lockedHash,
        }),
      })
        .then((r) => r.json())
        .then((data) => {
          if (Array.isArray(data?.standings)) setBackendRows(data.standings);
          if (data?.persistence) setPersistence(data.persistence);
        })
        .catch(() => {});
    }, 600);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, managerId, picks.join(","), captain, squadPoints, lockedHash, identity.name]);

  const inviteLink = useMemo(() => {
    if (typeof window === "undefined" || picks.length !== SQUAD_SIZE || !captain) return "";
    const params = new URLSearchParams({
      challenge: picks.join(","), captain,
      manager: identity.name, pts: String(squadPoints),
    });
    return `${window.location.origin}/app?${params.toString()}`;
  }, [picks, captain, identity.name, squadPoints]);

  async function copyInvite() {
    if (!inviteLink) return;
    try {
      await navigator.clipboard.writeText(`Beat my SquadStocks squad: ${inviteLink}`);
      setInviteCopied(true);
      awardBadge("challenger");
      setTimeout(() => setInviteCopied(false), 2000);
    } catch { /* clipboard unavailable */ }
  }

  async function leagueAction(action: "create-league" | "join-league") {
    setLeagueMsg(null);
    try {
      const res = await fetch("/api/league", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          action === "create-league"
            ? { action, name: leagueName, squadId: managerId }
            : { action, code: joinCode, squadId: managerId }
        ),
      });
      const data = await res.json();
      if (!res.ok) { setLeagueMsg(data?.error || "Something went wrong."); return; }
      const leagueInfo: PrivateLeague = data.league;
      setActiveLeague(leagueInfo);
      setLeagueRows(Array.isArray(data.standings) ? data.standings : []);
      if (data.persistence) setPersistence(data.persistence);
      setMyLeagues((prev) => {
        const next = [...prev.filter((l) => l.code !== leagueInfo.code), leagueInfo];
        localStorage.setItem("fsl-my-leagues", JSON.stringify(next));
        return next;
      });
      if (action === "create-league") awardBadge("league-creator");
      setLeagueMsg(
        action === "create-league"
          ? `League created. Share code ${leagueInfo.code} with friends.`
          : `Joined ${leagueInfo.name}. You're in.`
      );
    } catch {
      setLeagueMsg("Could not reach the league server. Try again.");
    }
  }

  async function viewLeague(code: string) {
    try {
      const res = await fetch(`/api/league?code=${encodeURIComponent(code)}`);
      const data = await res.json();
      if (!res.ok) { setLeagueMsg(data?.error || "League not found."); return; }
      setActiveLeague(data.league);
      setLeagueRows(Array.isArray(data.standings) ? data.standings : []);
      setChatMsgs(Array.isArray(data.messages) ? data.messages : []);
    } catch {
      setLeagueMsg("Could not reach the league server.");
    }
  }

  function downloadSquadPng() {
    const canvas = document.createElement("canvas");
    canvas.width = 1200; canvas.height = 630;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const grad = ctx.createLinearGradient(0, 0, 1200, 630);
    // Canvas uses the same 5-colour palette as globals.css (literals, same values)
    grad.addColorStop(0, "#25b35f"); grad.addColorStop(0.6, "#041c0f"); grad.addColorStop(1, "#041c0f");
    ctx.fillStyle = grad; ctx.fillRect(0, 0, 1200, 630);
    ctx.strokeStyle = "#e8b84b"; ctx.lineWidth = 6; ctx.strokeRect(24, 24, 1152, 582);
    ctx.fillStyle = "#f4fbf5"; ctx.font = "900 34px Georgia, serif";
    ctx.fillText("SQUADSTOCKS · WEEK 1", 64, 96);
    ctx.fillStyle = "#f4fbf5"; ctx.font = "900 64px Georgia, serif";
    ctx.fillText(`${identity.name} — ${squadPoints} pts`, 64, 180);
    ctx.font = "700 30px sans-serif"; ctx.fillStyle = "#f4fbf5";
    ctx.fillText(yourRank ? `Rank #${yourRank} · Captain scores double · Beat my squad` : "Captain scores double · Beat my squad", 64, 232);
    picks.forEach((t, i) => {
      const x = 64 + i * 218, y = 300;
      ctx.globalAlpha = t === captain ? 1 : 0.12;
      ctx.fillStyle = t === captain ? "#e8b84b" : "#f4fbf5";
      ctx.beginPath(); ctx.roundRect(x, y, 196, 190, 24); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = t === captain ? "#041c0f" : "#f4fbf5";
      ctx.font = "900 44px sans-serif"; ctx.fillText(t, x + 24, y + 72);
      ctx.font = "800 30px sans-serif";
      ctx.fillText(`${pointsFor(quotes[t], t === captain)} pts`, x + 24, y + 122);
      if (t === captain) { ctx.font = "900 24px sans-serif"; ctx.fillText("CAPTAIN 2X", x + 24, y + 162); }
    });
    ctx.fillStyle = "#f4fbf5"; ctx.font = "700 24px sans-serif";
    ctx.fillText("Points only · fantasy-stock-league-olive.vercel.app", 64, 566);
    const finish = (blob: Blob | null) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = "squadstocks-squad.png"; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    };
    if (navigator.share && navigator.canShare) {
      canvas.toBlob(async (blob) => {
        if (!blob) return;
        const file = new File([blob], "squadstocks-squad.png", { type: "image/png" });
        if (navigator.canShare({ files: [file] })) {
          try { await navigator.share({ files: [file], text: shareText }); awardBadge("challenger"); return; } catch { /* fall back to download */ }
        }
        finish(blob);
      }, "image/png");
    } else {
      canvas.toBlob(finish, "image/png");
    }
  }

  function togglePick(ticker: string) {
    setMessage(null);
    if (picks.includes(ticker)) {
      setPicks(picks.filter((t) => t !== ticker));
      if (captain === ticker) setCaptain(null);
      setLockedHash(null); setLockedAt(null);
      return;
    }
    if (picks.length >= SQUAD_SIZE) { setMessage(`Squad is full — remove a stock before adding ${ticker}.`); return; }
    if (BY_TICKER[ticker].cost > remaining) {
      setMessage(`${ticker} costs ${BY_TICKER[ticker].cost} pts but you only have ${remaining} left. Swap a pricier pick out.`);
      return;
    }
    const next = [...picks, ticker];
    setPicks(next);
    if (!captain) setCaptain(ticker);
    setLockedHash(null); setLockedAt(null);
  }

  async function lockSquad() {
    if (!isValid) return;
    const payload = JSON.stringify({ week: 1, picks: [...picks].sort(), captain, budget: spent });
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(payload));
    const hash = Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
    setLockedHash(hash);
    setLockedAt(new Date().toISOString());
    if (challenger) { setTab("League"); setShowVs(true); } else setTab("Squad");
  }

  function castVote(choice: "NVDA" | "TSLA") {
    if (vote) return;
    setVote(choice);
    localStorage.setItem("fsl-vote", choice);
    awardBadge("meme-voter");
  }
  // Demo base votes + the user's real vote.
  const nvdaVotes = 42 + (vote === "NVDA" ? 1 : 0);
  const tslaVotes = 38 + (vote === "TSLA" ? 1 : 0);
  const nvdaPct = Math.round((nvdaVotes / (nvdaVotes + tslaVotes)) * 100);

  // ---- AI Coach: rule-based, computed from the actual squad ----
  const coach = useMemo(() => {
    if (picks.length === 0) return null;
    const sorted = [...picks].sort((a, b) => quotes[b].changePct - quotes[a].changePct);
    const best = sorted[0], worst = sorted[sorted.length - 1];
    const sectors = new Set(picks.map((t) => BY_TICKER[t].sector));
    const avgMove = picks.reduce((s, t) => s + quotes[t].changePct, 0) / picks.length;
    const volatility = picks.reduce((s, t) => s + Math.abs(quotes[t].changePct), 0) / picks.length;
    let score = 50 + avgMove * 14 + (spent / BUDGET) * 18 + sectors.size * 4 - Math.max(0, volatility - 1.6) * 8;
    if (captain === best) score += 10;
    if (captain && quotes[captain].changePct < 0) score -= 14;
    const grade = score >= 92 ? "A" : score >= 82 ? "A-" : score >= 72 ? "B+" : score >= 62 ? "B" : score >= 52 ? "C+" : score >= 42 ? "C" : "D";
    const advice: string[] = [];
    if (captain) {
      advice.push(
        captain === best
          ? `${captain} as captain is doing the heavy lifting — ${fmtPct(quotes[captain].changePct)} doubled is exactly how you win a week. Keep the armband there.`
          : `Captain check: ${captain} moved ${fmtPct(quotes[captain].changePct)} while ${best} did ${fmtPct(quotes[best].changePct)}. The armband on ${best} would have banked ${pointsFor(quotes[best], false) - pointsFor(quotes[captain], false)} more points.`
      );
    }
    advice.push(
      quotes[worst].changePct < 0
        ? `${worst} is dragging you down at ${fmtPct(quotes[worst].changePct)}. One more red day and I'd swap it for a steadier ${BY_TICKER[worst].sector === "Software & AI" ? "name" : "pick like MSFT"} next draft.`
        : `No passengers today — even your weakest pick, ${worst}, is green at ${fmtPct(quotes[worst].changePct)}. That's a balanced squad.`
    );
    advice.push(
      remaining > 8
        ? `You left ${remaining} budget points unspent. That's a player sitting on the bench — spend closer to 100 next week.`
        : `Budget use is sharp: ${spent}/100 spent across ${sectors.size} sectors. ${sectors.size >= 4 ? "Proper diversification." : "A bit concentrated, but conviction wins leagues."}`
    );
    if (picks.includes("COIN") && picks.includes("HOOD")) {
      advice.push("COIN + HOOD together? You don't fear volatility, you collect it. Fun to watch, dangerous on a red crypto day.");
    }
    const headline =
      picks.length < SQUAD_SIZE
        ? `You've drafted ${picks.length} of 5. Finish the squad and I'll give you the full verdict — right now ${best} is your star signing.`
        : avgMove >= 0
          ? `Your squad is ${avgMove >= 1 ? "flying" : "balanced"} — ${best} is carrying you and the captain call ${captain === best ? "is spot on" : "needs a rethink"}. Grade ${grade}, and here's why.`
          : `Rough day at the office. ${worst} hurt you and the market isn't apologising. Grade ${grade} — fixable, but fix it.`;
    return { grade, headline, advice, best, worst, sectors: sectors.size, volatility };
  }, [picks, captain, quotes, spent, remaining]);

  // ---- VS match: both squads recomputed from current prices ----
  const challengerPoints = challenger
    ? challenger.picks.reduce((sum, t) => sum + pointsFor(quotes[t], t === challenger.captain), 0)
    : null;
  const myVsPoints = picks.length === SQUAD_SIZE && captain ? squadPoints : null;
  const vsMargin = challengerPoints !== null && myVsPoints !== null ? myVsPoints - challengerPoints : null;
  const vsLeader = vsMargin === null ? null : vsMargin > 0 ? "you" : vsMargin < 0 ? "challenger" : "tie";
  const vsRacePct = (() => {
    if (challengerPoints === null || myVsPoints === null) return 50;
    const offset = -Math.min(0, challengerPoints, myVsPoints) + 10;
    const a = challengerPoints + offset, b = myVsPoints + offset;
    return Math.round((a / (a + b)) * 100);
  })();
  const vsCastText = challenger && challengerPoints !== null
    ? `VS match on SquadStocks: ${challenger.manager} ${challengerPoints} pts vs ${identity.name} ${myVsPoints ?? "—"} pts (Week 1, live). ${vsLeader === "you" ? "I'm leading." : vsLeader === "challenger" ? "They're leading — rematch?" : vsLeader === "tie" ? "Dead level." : "Accept the challenge:"} ${inviteLink || ""}`.trim()
    : "";
  async function copyVsLink() {
    if (!inviteLink) return;
    try {
      await navigator.clipboard.writeText(`Rematch? Beat my SquadStocks squad: ${inviteLink}`);
      setVsCopied(true); awardBadge("challenger");
      setTimeout(() => setVsCopied(false), 2000);
    } catch { /* clipboard unavailable */ }
  }

  const shareText = captain
    ? `My SquadStocks squad (Week 1): ${picks.map((t) => (t === captain ? `${t} (C)` : t)).join(" · ")} — ${squadPoints} pts${yourRank ? `, rank #${yourRank}` : ""}. Draft your 5 and beat me.`
    : "Draft your starting 5 on SquadStocks — captain scores double. Beat my squad.";
  const castText = inviteLink ? `${shareText} ${inviteLink}` : shareText;
  const castUrl = `https://warpcast.com/~/compose?text=${encodeURIComponent(castText)}`;

  const formationRows = useMemo(() => {
    const others = picks.filter((t) => t !== captain);
    return { captain, mid: others.slice(0, 2), back: others.slice(2, 4) };
  }, [picks, captain]);

  const validation = message
    ? message
    : picks.length < SQUAD_SIZE
      ? `Pick ${SQUAD_SIZE - picks.length} more stock${SQUAD_SIZE - picks.length === 1 ? "" : "s"} — ${remaining} budget points left. Tap a card to draft it, tap C to make it captain.`
      : !captain
        ? "Squad of 5 picked. Now choose your captain — they score double."
        : lockedHash
          ? "Squad locked for Week 1. Good luck, gaffer."
          : `Squad complete: ${spent}/100 spent, ${captain} captains at 2x. Lock it in.`;

  return (
    <main className="shell">
      <header className="topbar">
        <div className="crest"><Trophy /></div>
        <div className="wordmark">
          <h1>SquadStocks</h1>
          <p>Draft stocks like footballers · Captain scores double</p>
        </div>
        <div className="week-pill"><b>Week 1</b><span>SEASON 1</span></div>
      </header>
      <div className="identity-bar">
        {identity.avatar
          ? <img className="identity-avatar" src={identity.avatar} alt="" />
          : <span className="identity-avatar fallback">{identity.name.replace("@", "").slice(0, 2).toUpperCase()}</span>}
        <span className="identity-name">{identity.name}</span>
        <span className="identity-source">{identity.source === "farcaster" ? "Farcaster manager" : "Guest manager"}</span>
        <span className="streak-chip">{streak} day streak</span>
        {identity.source === "guest" && (
          <input
            className="identity-input"
            placeholder="Manager name"
            defaultValue={identity.name === "Guest manager" ? "" : identity.name}
            maxLength={40}
            onBlur={(e) => {
              const name = e.target.value.trim();
              if (name) {
                setIdentity((prev) => ({ ...prev, name }));
                localStorage.setItem("fsl-manager-name", name);
              }
            }}
          />
        )}
      </div>

      {tab === "Draft" && (
        <section>
          {challenger && (
            <div className="challenge-banner">
              <div className="kicker">Challenge accepted?</div>
              <h3>{challenger.manager} dares you to beat this squad{challenger.points !== null ? ` — ${challenger.points} pts` : ""}</h3>
              <div className="share-chips">
                {challenger.picks.map((t) => (
                  <span key={t} className={`share-chip ${t === challenger.captain ? "" : "plain"}`}>
                    {t}{t === challenger.captain ? " (C)" : ""} · {pointsFor(quotes[t], t === challenger.captain)} pts
                  </span>
                ))}
              </div>
              <p>Draft your own 5 below. Higher points wins the grudge match.</p>
            </div>
          )}
          <div className="hero">
            <div className="kicker">Draft room · Week 1</div>
            <h2>Draft your <em>starting 5.</em></h2>
            <p>100 budget points, five tokenized stocks, one captain at 2x. Prices move, points move, friends get beaten.</p>
            <span className={`price-state ${priceSource === "live" ? "" : "example"}`}>
              <span className="dot" />
              {priceSource === "live" ? "Live prices" : priceSource === "partial" ? "Live prices (some example)" : "Example prices"}
            </span>
          </div>

          <div className="lock-proof">
            <b>Daily quest — {questTicker}:</b> {questEarned ? `in your squad and green (${fmtPct(quotes[questTicker].changePct)}) — +20 bonus banked.` : picks.includes(questTicker) ? `${questTicker} is in your squad but red today (${fmtPct(quotes[questTicker].changePct)}) — no bonus yet.` : `draft ${questTicker} and if it finishes green today you bank +20 bonus points.`}
          </div>
          <div className="budget">
            <div className="budget-row">
              <span className="label">Budget used</span>
              <span className="amount">{spent} <span>/ {BUDGET} pts</span></span>
            </div>
            <div className="budget-bar"><i style={{ width: `${spent}%` }} /></div>
            <p className={`budget-msg ${message ? "warn" : ""}`}>{validation}</p>
            <div className="picked-line">
              {picks.length === 0
                ? <span className="picked-chip empty">No picks yet — tap a card below</span>
                : picks.map((t) => (
                    <span key={t} className="picked-chip">{t}{t === captain ? " · C 2x" : ""} · {BY_TICKER[t].cost}</span>
                  ))}
            </div>
          </div>

          <div className="section-title"><h3>Stock pool</h3><span>{picks.length}/5 picked · {remaining} pts left</span></div>
          <div className="pool">
            {STOCKS.map((stock) => {
              const q = quotes[stock.ticker];
              const selected = picks.includes(stock.ticker);
              const isCaptain = captain === stock.ticker;
              return (
                <article key={stock.ticker} className={`stock ${selected ? "selected" : ""}`}>
                  {isCaptain && <div className="captain-ribbon">CAPTAIN 2X</div>}
                  <div className="ticker">{stock.ticker}</div>
                  <div className="name">{stock.name} · {stock.sector}</div>
                  <span className="cost-badge">{stock.cost} pts</span>
                  <Sparkline data={q.spark} up={q.changePct >= 0} />
                  <div className="price-line">
                    <span>{fmtPrice(q.price)}</span>
                    <span className={q.changePct >= 0 ? "up" : "down"}>{fmtPct(q.changePct)}</span>
                  </div>
                  <div className="stock-actions">
                    <button className="pick-btn" onClick={() => togglePick(stock.ticker)}>
                      {selected ? "Drafted ✓" : "Draft"}
                    </button>
                    <button
                      className={`cap-btn ${isCaptain ? "on" : ""}`}
                      disabled={!selected}
                      title={selected ? "Make captain (2x points)" : "Draft this stock first"}
                      onClick={() => { setCaptain(stock.ticker); setLockedHash(null); setLockedAt(null); }}
                    >
                      C 2x
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          <button className="lock-btn" disabled={!isValid} onClick={lockSquad}>
            {lockedHash ? "Squad locked ✓ — view it" : isValid ? "Lock my squad" : `Pick ${Math.max(0, SQUAD_SIZE - picks.length)} more to lock`}
          </button>
          {lockedHash && (
            <div className="lock-proof">
              <b>Draft lock proof (SHA-256):</b><br /><code>0x{lockedHash}</code><br />
              Locked {lockedAt ? new Date(lockedAt).toLocaleString() : ""}. This hash is ready to anchor on Base Sepolia — no onchain transaction has been sent yet.
            </div>
          )}
          <p className="fineprint">Points only — no real money, no real stock buying, no prizes in Week 1. Points = % price move × 10, captain doubled. {priceSource === "live" ? "Prices via Yahoo Finance." : "Showing example prices until the live feed answers."}</p>
        </section>
      )}

      {tab === "Squad" && (
        <section>
          <div className="section-title"><h3>My Squad · Week 1</h3><span>{priceSource === "live" ? "Live prices" : "Example prices"}</span></div>
          {picks.length === 0 ? (
            <div className="empty">
              <Trophy size={44} />
              <h3>No squad yet, gaffer.</h3>
              <p>Draft 5 stocks with 100 budget points, name your captain, and they'll line up here on the pitch.</p>
              <button className="gold-btn" onClick={() => setTab("Draft")}>Go to Draft</button>
            </div>
          ) : (
            <>
              <div className="scoreboard">
                <div className="pts">{squadPoints} <span>PTS</span></div>
                <div className="meta">
                  {yourRank ? <>Rank <b>#{yourRank}</b> this week<br /></> : <>Draft 5 to enter the league<br /></>}
                  {spent}/100 budget · Captain {captain ?? "—"}
                </div>
              </div>
              <div className="pitch">
                <div className="pitch-lines" /><div className="pitch-lines bottom" />
                <div className="formation">
                  {formationRows.captain && (
                    <div className="formation-row">
                      <PlayerCard ticker={formationRows.captain} quote={quotes[formationRows.captain]} captain />
                    </div>
                  )}
                  <div className="formation-row">
                    {formationRows.mid.map((t) => <PlayerCard key={t} ticker={t} quote={quotes[t]} />)}
                  </div>
                  <div className="formation-row">
                    {formationRows.back.map((t) => <PlayerCard key={t} ticker={t} quote={quotes[t]} />)}
                  </div>
                </div>
              </div>
              {lockedHash ? (
                <div className="lock-proof">
                  <b>Draft locked.</b> SHA-256 proof <code>0x{lockedHash.slice(0, 16)}…{lockedHash.slice(-8)}</code> — ready to anchor on Base Sepolia, not sent onchain yet.
                </div>
              ) : (
                <button className="lock-btn" disabled={!isValid} onClick={lockSquad}>
                  {isValid ? "Lock my squad" : "Finish your draft to lock"}
                </button>
              )}
              {isValid && (
                <div className="action-stack">
                  <button className="gold-btn wide" onClick={copyInvite}>
                    {inviteCopied ? "Challenge link copied ✓" : "Copy Beat-my-squad link"}
                  </button>
                  <button className="copy-btn" onClick={downloadSquadPng}>Download / share squad card PNG</button>
                </div>
              )}
              {questBonus > 0 && (
                <div className="lock-proof"><b>Daily quest banked:</b> {questTicker} green in your squad — +{questBonus} bonus on top of your {squadPoints} pts.</div>
              )}
              <div className="battle">
                <h3>Price alerts {alertsOn ? "on" : "off"}</h3>
                <p className="sub">Alerts fire on this device when any pick moves 5% or more.</p>
                <button className="copy-btn inline" onClick={() => { const next = !alertsOn; setAlertsOn(next); try { localStorage.setItem("fsl-alerts-on", next ? "1" : "0"); } catch {} }}>
                  {alertsOn ? "Turn alerts off" : "Turn alerts on"}
                </button>
                {alertsOn && (priceAlerts.length === 0
                  ? <p className="sub" style={{ marginTop: 10 }}>No pick has moved 5% yet today.</p>
                  : priceAlerts.map((t) => (
                      <div key={t} className="board-row"><div className="who"><b>{t} {quotes[t].changePct >= 0 ? "surging" : "sliding"}</b><small>{fmtPct(quotes[t].changePct)} today · {pointsFor(quotes[t], t === captain)} pts</small></div></div>
                    )))}
              </div>
              {picks.length === SQUAD_SIZE && (
                <div className="battle">
                  <h3>Mid-week swap — {swapUsed ? "used" : "1 free swap"}</h3>
                  <p className="sub">Swap one stock out for another within budget. One per week; your squad needs locking again after.</p>
                  {swapUsed ? <p className="sub">Swap used for Week 1. Next swap opens in Week 2.</p> : (
                    <>
                      <div className="picked-line">
                        {picks.map((t) => (<button key={t} className={`picked-chip ${swapOut === t ? "you" : ""}`} onClick={() => setSwapOut(t)}>Out: {t}</button>))}
                      </div>
                      <div className="picked-line" style={{ marginTop: 8 }}>
                        {STOCKS.filter((st) => !picks.includes(st.ticker)).map((st) => (<button key={st.ticker} className={`picked-chip ${swapIn === st.ticker ? "you" : ""}`} onClick={() => setSwapIn(st.ticker)}>In: {st.ticker} · {st.cost}</button>))}
                      </div>
                      <button className="gold-btn" style={{ marginTop: 10 }} disabled={!swapOut || !swapIn} onClick={doSwap}>Confirm swap</button>
                    </>
                  )}
                </div>
              )}
              <div className="battle">
                <h3>Onchain winner badge</h3>
                <p className="sub">{process.env.NEXT_PUBLIC_BADGE_CONTRACT ? `Contract deployed on Base Sepolia: ${process.env.NEXT_PUBLIC_BADGE_CONTRACT}. Claim it from the winner panel when you top the week.` : "Contract is written in the repo but not deployed yet — deploying needs the project wallet with Base Sepolia testnet ETH. No transaction has been sent."}</p>
              </div>
              {lockedHash && yourRank === 1 && (
                <div className="winner-badge">
                  <Trophy size={34} />
                  <div>
                    <b>Weekly winner badge ready to claim</b>
                    <p>Your lock hash is set for Base Sepolia. The badge contract is in the repo but not deployed yet — claiming needs the project wallet to deploy it. No transaction has been sent.</p>
                    <button className="copy-btn" onClick={() => setBadgeClaimed(true)}>
                      {badgeClaimed ? "Claim queued — awaiting contract deploy" : "Claim winner badge"}
                    </button>
                  </div>
                </div>
              )}
              <p className="fineprint">Points = % price move × 10 per stock, captain doubled. Squad saved on this device and to the league server ({persistence === "postgres" ? "persistent database" : "demo persistence — resets until a database is connected"}).</p>
            </>
          )}
        </section>
      )}

      {tab === "League" && showVs && (
        <section>
          <button className="vs-back" onClick={() => setShowVs(false)}>← Back to League</button>
          <div className="section-title"><h3>VS Match · Week 1</h3><span>{priceSource === "live" ? "Live points" : "Example prices"}</span></div>
          {!challenger ? (
            <div className="empty">
              <Trophy size={44} />
              <h3>No opponent yet.</h3>
              <p>Invite someone to a head-to-head: copy your Beat-my-squad link and send it. When they open it, they land straight in this VS match against your squad.</p>
              {isValid ? (
                <button className="gold-btn" onClick={copyInvite}>{inviteCopied ? "Challenge link copied ✓" : "Copy Beat-my-squad link"}</button>
              ) : (
                <button className="gold-btn" onClick={() => { setShowVs(false); setTab("Draft"); }}>Draft your 5 first</button>
              )}
            </div>
          ) : (
            <>
              <div className={`vs-banner ${vsLeader ?? ""}`}>
                {myVsPoints === null
                  ? <><b>{challenger.manager} has challenged you.</b><span>Draft your 5 to accept — their squad is scoring {challengerPoints} pts live right now.</span></>
                  : vsLeader === "tie"
                    ? <><b>Dead level — {myVsPoints} pts each.</b><span>Next price move breaks the tie. Match ends at Week 1 close.</span></>
                    : vsLeader === "you"
                      ? <><b>You're leading by {Math.abs(vsMargin ?? 0)} pts.</b><span>{identity.name} {myVsPoints} — {challengerPoints} {challenger.manager}. Match ends at Week 1 close, no winner yet.</span></>
                      : <><b>{challenger.manager} is leading by {Math.abs(vsMargin ?? 0)} pts.</b><span>{challenger.manager} {challengerPoints} — {myVsPoints} {identity.name}. Match ends at Week 1 close, no winner yet.</span></>}
              </div>
              <div className="vs-heads">
                <div className={`vs-head ${vsLeader === "challenger" ? "leading" : ""}`}>
                  <div className="face">{challenger.manager.replace("@", "").slice(0, 2).toUpperCase()}</div>
                  <div className="vs-name">{challenger.manager}</div>
                  <div className="vs-pts">{challengerPoints} <span>PTS</span></div>
                  {vsLeader === "challenger" && <span className="leading-tag">LEADING</span>}
                </div>
                <div className="vs-badge big">VS</div>
                <div className={`vs-head ${vsLeader === "you" ? "leading" : ""}`}>
                  <div className="face">{identity.avatar ? <img src={identity.avatar} alt="" /> : identity.name.replace("@", "").slice(0, 2).toUpperCase()}</div>
                  <div className="vs-name">{identity.name} (you)</div>
                  <div className="vs-pts">{myVsPoints ?? "—"} <span>PTS</span></div>
                  {vsLeader === "you" && <span className="leading-tag">LEADING</span>}
                  {vsLeader === "tie" && <span className="leading-tag tie">TIED</span>}
                </div>
              </div>
              {myVsPoints !== null && (
                <div className="vs-race" aria-label="Points race">
                  <i style={{ width: `${vsRacePct}%` }} /><em style={{ width: `${100 - vsRacePct}%` }} />
                </div>
              )}
              <div className="vs-columns">
                <div className="vs-col">
                  <h4>{challenger.manager}'s squad</h4>
                  {challenger.picks.map((t) => (
                    <div key={t} className={`vs-row ${t === challenger.captain ? "captain" : ""}`}>
                      <span className="vs-ticker">{t}{t === challenger.captain && <span className="cap-tag inline">C 2X</span>}</span>
                      <span className={quotes[t].changePct >= 0 ? "up" : "down"}>{fmtPct(quotes[t].changePct)}</span>
                      <b>{pointsFor(quotes[t], t === challenger.captain)} pts</b>
                    </div>
                  ))}
                </div>
                <div className="vs-col">
                  <h4>Your squad</h4>
                  {myVsPoints === null ? (
                    <div className="vs-empty">
                      <p>No squad yet. Draft 5 stocks, pick a captain, lock it — then this match goes live.</p>
                      <button className="gold-btn" onClick={() => { setShowVs(false); setTab("Draft"); }}>Draft your 5 to accept the challenge</button>
                    </div>
                  ) : picks.map((t) => (
                    <div key={t} className={`vs-row ${t === captain ? "captain" : ""}`}>
                      <span className="vs-ticker">{t}{t === captain && <span className="cap-tag inline">C 2X</span>}</span>
                      <span className={quotes[t].changePct >= 0 ? "up" : "down"}>{fmtPct(quotes[t].changePct)}</span>
                      <b>{pointsFor(quotes[t], t === captain)} pts</b>
                    </div>
                  ))}
                </div>
              </div>
              <p className="fineprint">Both totals are recomputed live from current {priceSource === "live" ? "live" : "example"} prices — points = % move × 10, captain doubled. The link's original points aren't trusted. Leader is shown, not a final winner, until Week 1 closes. Points only, no prizes.</p>
              {isValid && (
                <div className="action-stack">
                  <a className="cast-btn" href={`https://warpcast.com/~/compose?text=${encodeURIComponent(vsCastText)}`} target="_blank" rel="noreferrer">Cast this VS match on Farcaster</a>
                  <button className="copy-btn" onClick={copyVsLink}>{vsCopied ? "Rematch link copied ✓" : "Copy rematch / challenge-back link"}</button>
                  <button className="copy-btn" onClick={() => { localStorage.removeItem("fsl-challenge"); setChallenger(null); setShowVs(false); }}>End this match</button>
                </div>
              )}
            </>
          )}
        </section>
      )}

      {tab === "League" && !showVs && (
        <section>
          <div className="section-title"><h3>Weekly League · Week 1</h3><span>Resets Monday</span></div>
          <div className="lock-proof">
            <b>Season 1 · Week 1 ends {weekEnd}.</b> Week 2 starts {weekStart} — points reset, last week's winner is crowned, and your mid-week swap refreshes. {seasonWinner ? `Current leader: ${seasonWinner.name} (${seasonWinner.points} pts).` : ""}
          </div>
          <div className="battle">
            <h3>Shared leaderboard — live from the server</h3>
            <p className="sub">{persistence === "postgres" ? "Saved squads from every manager, stored in the persistent database." : "Saved squads from every manager on this server. Demo persistence — resets on redeploy until a database is connected."}</p>
            <button className="copy-btn inline" onClick={refreshStandings}>{refreshing ? "Refreshing…" : "Refresh standings"}</button>
            <div className="board" style={{ marginTop: 10 }}>
              {backendRows.length === 0
                ? <div className="board-row"><div className="who"><small>No squads saved on the server yet — lock yours and it appears here.</small></div></div>
                : [...backendRows].sort((a, b) => b.points - a.points).map((row, i) => (
                    <div key={row.id} className={`board-row ${row.id === managerId ? "you" : ""}`}>
                      <div className="rank">{i + 1}</div>
                      <div className="who"><b>{row.manager}{row.id === managerId && <span className="you-tag">YOU</span>}</b><small>Captain: {row.captain} · {row.picks.join(" · ")}</small></div>
                      <div className="bpts">{row.points}</div>
                    </div>
                  ))}
            </div>
          </div>
          <button className="vs-entry" onClick={() => setShowVs(true)}>
            <span className="vs-badge">VS</span>
            <span className="vs-entry-text">
              <b>{challenger ? `VS Match vs ${challenger.manager}` : "VS Match — invite someone"}</b>
              <small>{challenger
                ? (myVsPoints !== null ? `Live: you ${myVsPoints} — ${challengerPoints} them. Tap to view the match.` : `${challenger.manager} is waiting. Draft your 5 to accept.`)
                : "Head-to-head against a friend. Copy your challenge link and they land in the match."}</small>
            </span>
            <span className="vs-entry-arrow">→</span>
          </button>

          <div className="podium">
            {[league[1], league[0], league[2]].map((row, i) =>
              row ? (
                <div key={row.name} className={`place ${i === 1 ? "first" : i === 2 ? "third" : ""} ${row.you ? "you" : ""}`}>
                  <div className="face">{row.avatar ? <img src={row.avatar} alt="" /> : row.you ? "YOU" : row.name.replace("@", "").slice(0, 2).toUpperCase()}</div>
                  <div className="pname">{row.name}</div>
                  <div className="ppts">{row.points} PTS</div>
                  <div className="block">{i === 1 ? "1" : i === 0 ? "2" : "3"}</div>
                </div>
              ) : null
            )}
          </div>
          <div className="board">
            {league.map((row, i) => (
              <div key={row.name} className={`board-row ${row.you ? "you" : ""}`}>
                <div className="rank">{i + 1}</div>
                <div className="who">
                  <b>{row.name}{row.you && <span className="you-tag">YOU</span>}</b>
                  <small>Captain: {row.captain}</small>
                </div>
                <div className="bpts">{row.points}</div>
              </div>
            ))}
          </div>
          {yourRank === 0 && (
            <p className="fineprint">Draft a full squad of 5 with a captain and your real points join this table.</p>
          )}

          <div className="private-leagues">
            <h3>Private leagues</h3>
            <p className="sub">Create a league, share the 6-letter code, friends join with their locked squads.</p>
            <div className="league-form">
              <input value={leagueName} onChange={(e) => setLeagueName(e.target.value)} placeholder="League name e.g. Lagos Gaffer" maxLength={40} />
              <button className="gold-btn" onClick={() => leagueAction("create-league")}>Create</button>
            </div>
            <div className="league-form">
              <input value={joinCode} onChange={(e) => setJoinCode(e.target.value.toUpperCase())} placeholder="Join code" maxLength={6} />
              <button className="copy-btn inline" onClick={() => leagueAction("join-league")}>Join</button>
            </div>
            {leagueMsg && <p className="league-msg">{leagueMsg}</p>}
            {myLeagues.length > 0 && (
              <div className="my-leagues">
                {myLeagues.map((l) => (
                  <button key={l.code} className={`league-chip ${activeLeague?.code === l.code ? "on" : ""}`} onClick={() => viewLeague(l.code)}>
                    {l.name} · {l.code}
                  </button>
                ))}
              </div>
            )}
            {activeLeague && (
              <div className="board mini">
                <div className="board-row head"><div className="who"><b>{activeLeague.name}</b><small>Code {activeLeague.code} · {activeLeague.members} manager{activeLeague.members === 1 ? "" : "s"}</small></div></div>
                {leagueRows.length === 0
                  ? <div className="board-row"><div className="who"><small>No squads yet — share the code.</small></div></div>
                  : leagueRows.map((row, i) => (
                      <div key={row.id} className={`board-row ${row.id === managerId ? "you" : ""}`}>
                        <div className="rank">{i + 1}</div>
                        <div className="who"><b>{row.manager}{row.id === managerId && <span className="you-tag">YOU</span>}</b><small>Captain: {row.captain} · {row.picks.join(" · ")}</small></div>
                        <div className="bpts">{row.points}</div>
                      </div>
                    ))}
              </div>
            )}
            {activeLeague && (
              <div className="battle">
                <h3>League chat — {activeLeague.name}</h3>
                <p className="sub">Trash talk, kept in the league. {persistence === "postgres" ? "Stored with the league." : "Stored on the server in demo persistence."}</p>
                <div className="board">
                  {chatMsgs.length === 0
                    ? <div className="board-row"><div className="who"><small>No messages yet — start the trash talk.</small></div></div>
                    : chatMsgs.map((m, i) => (
                        <div key={i} className="board-row"><div className="who"><b>{m.manager}</b><small>{m.text}</small></div></div>
                      ))}
                </div>
                <div className="league-form" style={{ marginTop: 10 }}>
                  <input value={chatText} onChange={(e) => setChatText(e.target.value)} placeholder="Say something…" maxLength={140} onKeyDown={(e) => { if (e.key === "Enter") sendChat(); }} />
                  <button className="gold-btn" onClick={sendChat}>Send</button>
                </div>
              </div>
            )}
            <p className="fineprint">{persistence === "postgres"
              ? "Squads and leagues are saved in a persistent database."
              : "Demo persistence: squads/leagues are saved on the server but reset on redeploy until a database is connected (one DATABASE_URL env var). Demo rivals are labelled; real saved squads appear above."}</p>
          </div>

          <div className="battle">
            <h3>Meme Battle VS</h3>
            <p className="sub">This week's grudge match: NVDA bulls vs TSLA bulls.<br />Vote once — winner takes the bragging rights.</p>
            <div className="vs-grid">
              <button className={`vs-card ${vote === "NVDA" ? "voted" : ""}`} onClick={() => castVote("NVDA")} disabled={!!vote}>
                <span className="ticker">NVDA</span>
                <small>AI chips · {fmtPct(quotes.NVDA.changePct)} today</small>
                <span className="pct">{vote ? `${nvdaPct}%` : "Vote"}</span>
                <small>{nvdaVotes} votes</small>
              </button>
              <div className="vs-badge">VS</div>
              <button className={`vs-card ${vote === "TSLA" ? "voted" : ""}`} onClick={() => castVote("TSLA")} disabled={!!vote}>
                <span className="ticker">TSLA</span>
                <small>EVs · {fmtPct(quotes.TSLA.changePct)} today</small>
                <span className="pct">{vote ? `${100 - nvdaPct}%` : "Vote"}</span>
                <small>{tslaVotes} votes</small>
              </button>
            </div>
            {vote && (
              <>
                <div className="vote-bar"><i style={{ width: `${nvdaPct}%` }} /><em style={{ width: `${100 - nvdaPct}%` }} /></div>
                <p className="sub" style={{ marginTop: 10 }}>You voted {vote}. One vote per manager — no take-backs.</p>
              </>
            )}
          </div>
          <p className="fineprint">Rival managers above are demo league data for Week 1 preview; your row and your vote are real, computed from your squad. Points only, no prizes.</p>
        </section>
      )}

      {tab === "Coach" && (
        <section>
          <div className="section-title"><h3>AI Coach · Week 1</h3><span>{priceSource === "live" ? "Live prices" : "Example prices"}</span></div>
          {!coach ? (
            <div className="empty">
              <CoachMascot />
              <h3>Coach needs a squad first.</h3>
              <p>Draft your 5 and I'll grade it, roast your weak pick, and tell you exactly who should wear the armband.</p>
              <button className="gold-btn" onClick={() => setTab("Draft")}>Draft my 5</button>
            </div>
          ) : (
            <>
              <div className="coach-head">
                <div className="mascot"><CoachMascot /></div>
                <div className="bubble">{coach.headline}</div>
              </div>
              <div className="grade-row">
                <div className="grade-stamp"><div><div className="grade">{coach.grade}</div><small>SQUAD GRADE</small></div></div>
                <div className="coach-stats">
                  <div className="stat"><small>Best pick</small><b>{coach.best} {fmtPct(quotes[coach.best].changePct)}</b></div>
                  <div className="stat"><small>Weak spot</small><b>{coach.worst} {fmtPct(quotes[coach.worst].changePct)}</b></div>
                  <div className="stat"><small>Budget</small><b>{spent}/100 pts</b></div>
                  <div className="stat"><small>Risk</small><b>{coach.volatility >= 1.8 ? "High" : coach.volatility >= 1 ? "Medium" : "Steady"}</b></div>
                </div>
              </div>
              <div className="advice">
                <h3>Coach's notes</h3>
                <ul>{coach.advice.map((line, i) => <li key={i}>{line}</li>)}</ul>
              </div>
              <div className="share-card">
                <div className="kicker">SquadStocks · Week 1</div>
                <h3>My Squad — {squadPoints} pts{yourRank ? ` · Rank #${yourRank}` : ""}</h3>
                <p className="line">Think your 5 can beat mine? Draft yours, captain scores double.</p>
                <div className="share-chips">
                  {picks.map((t) => (
                    <span key={t} className={`share-chip ${t === captain ? "" : "plain"}`}>
                      {t}{t === captain ? " (C)" : ""} · {pointsFor(quotes[t], t === captain)}
                    </span>
                  ))}
                </div>
              </div>
              <div className="profile-card">
                <div className="profile-head">
                  {identity.avatar
                    ? <img className="identity-avatar" src={identity.avatar} alt="" />
                    : <span className="identity-avatar fallback">{identity.name.replace("@", "").slice(0, 2).toUpperCase()}</span>}
                  <div>
                    <b>{identity.name}</b>
                    <small>{identity.source === "farcaster" ? `Farcaster fid ${identity.fid}` : "Guest manager"} · {streak} day check-in streak · {badges.length}/{BADGES.length} badges</small>
                  </div>
                </div>
                <div className="badge-grid">
                  {BADGES.map((b) => (
                    <div key={b.id} className={`badge-item ${badges.includes(b.id) ? "earned" : ""}`}>
                      <b>{badges.includes(b.id) ? "★ " : ""}{b.label}</b>
                      <small>{b.hint}</small>
                    </div>
                  ))}
                </div>
              </div>
              <a className="cast-btn" href={castUrl} target="_blank" rel="noreferrer">Cast on Farcaster</a>
              <button className="copy-btn" onClick={downloadSquadPng}>Download / share squad card PNG</button>
              <button className="copy-btn" onClick={copyInvite}>{inviteCopied ? "Challenge link copied ✓" : "Copy Beat-my-squad link"}</button>
              <button className="copy-btn" onClick={() => { setTab("League"); setShowVs(true); }}>{challenger ? `View VS match vs ${challenger.manager}` : "Open VS match / invite someone"}</button>
              <button
                className="copy-btn"
                onClick={async () => {
                  try { await navigator.clipboard.writeText(shareText); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { setCopied(false); }
                }}
              >
                {copied ? "Copied ✓" : "Copy squad text"}
              </button>
              <p className="fineprint">Coach verdict is generated from your actual picks, captain, budget and {priceSource === "live" ? "live" : "example"} prices. Points only.</p>
            </>
          )}
        </section>
      )}

      <nav className="tabbar" aria-label="SquadStocks tabs">
        {(["Draft", "Squad", "League", "Coach"] as Tab[]).map((t) => (
          <button key={t} className={`tab ${tab === t ? "active" : ""}`} onClick={() => setTab(t)} aria-current={tab === t ? "page" : undefined}>
            {TAB_ICONS[t]}
            {t}
          </button>
        ))}
      </nav>
    </main>
  );
}

function PlayerCard({ ticker, quote, captain = false }: { ticker: string; quote: Quote; captain?: boolean }) {
  const pts = pointsFor(quote, captain);
  return (
    <article className={`player-card ${captain ? "captain" : ""}`}>
      {captain && <span className="cap-tag">CAPTAIN 2X</span>}
      <div className="ticker">{ticker}</div>
      <div className="pname">{BY_TICKER[ticker].name}</div>
      <div className="ppts">{pts} pts</div>
      <div className={`pmove ${quote.changePct >= 0 ? "up" : "down"}`}>{fmtPct(quote.changePct)} today</div>
    </article>
  );
}
