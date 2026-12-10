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
