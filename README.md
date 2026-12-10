# Fantasy Stock League

Draft 5 tokenized stocks like footballers. 100 budget points, one 2x captain,
weekly league, Meme Battle, AI Coach. Points only — no real money, no real
stock buying. Built as a Farcaster Mini App for Base Stocks Maxxing
(Meme & Community track).

## Run locally

```bash
npm install
npm run dev    # http://localhost:3000
npm run build  # production build check
```

## What's real vs demo

- **Real:** live prices from Yahoo Finance chart API (free, no key) via
  `/api/prices`, with a clearly-labelled example-price fallback if it fails.
  Your draft, captain, budget validation, points (=% move x10, captain
  doubled), SHA-256 draft-lock hash, Meme Battle vote, AI Coach grade/advice
  computed from your actual squad, Cast on Farcaster intent link.
- **Demo:** rival managers on the leaderboard and the Meme Battle base vote
  counts are labelled demo data in the UI. Your row/vote are real.
- **Not yet onchain:** the draft-lock hash is ready to anchor on Base Sepolia;
  no transaction has been sent. `public/.well-known/farcaster.json` has
  `accountAssociation: null` — it needs signing with the Farcaster account
  after deploy, and URLs must become absolute production URLs.

## Tabs

Draft / Squad / League / Coach — bottom tab bar on every screen.

## Added for launch (features 1-7)

- **League backend API** (`/api/league`): save/load squads, standings,
  create/join private leagues by 6-letter code. Store abstraction in
  `app/lib/store.ts`: with `DATABASE_URL`/`FSL_DATABASE_URL` set it uses
  Postgres (persistent multiplayer, one env var); without it, demo
  persistence (server memory + /tmp, resets on redeploy) — labelled in UI.
  Do not reuse another project's database.
- **Farcaster identity** via `@farcaster/miniapp-sdk` context (fid,
  username, avatar) inside Warpcast; guest manager with editable name
  outside. `sdk.actions.ready()` called.
- **Invite/challenge link**: squad+captain+manager encoded in URL params;
  opening it shows the challenger banner. Copy link + cast intent.
- **Private leagues**: create with name + code, join by code, standings.
- **Squad PNG card**: canvas-generated 1200x630 gold card, download/share.
- **Streaks + badges**: daily check-in streak, 6 badges on Coach tab.
- **Base Sepolia readiness**: SHA-256 lock hash + winner-badge claim UI +
  `contracts/FantasyStockLeagueBadge.sol` (not deployed yet; needs project
  wallet with Base Sepolia testnet ETH). No fake transactions.
