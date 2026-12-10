import type { Metadata } from "next";
import Ticker from "./Ticker";
import "./landing.css";

const BASE = "https://fantasy-stock-league-olive.vercel.app";

export const metadata: Metadata = {
  title: "Fantasy Stock League — Draft stocks like footballers",
  description:
    "Draft 5 tokenized stocks with 100 points, pick a captain who scores 2x, and beat your friends in head-to-head VS matches. A Farcaster Mini App built for Base Stocks Maxxing. Points only — no real money, no real stock buying.",
  alternates: { canonical: `${BASE}/landing` },
  openGraph: {
    title: "Fantasy Stock League — Draft stocks like footballers",
    description:
      "Draft your starting 5. Captain scores double. Challenge a friend to a VS match.",
    url: `${BASE}/landing`,
    siteName: "Fantasy Stock League",
    type: "website",
    images: [{ url: `${BASE}/landing/squad.png`, width: 430, height: 932, alt: "Fantasy Stock League squad on the pitch" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Fantasy Stock League — Draft stocks like footballers",
    description: "Draft 5 stocks, captain 2x, beat your friends in a VS match. Points only.",
    images: [`${BASE}/landing/squad.png`],
  },
};

function Trophy({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M7 4h10v5a5 5 0 0 1-10 0V4Z" fill="#e8b84b" />
      <path d="M7 5H4a3 3 0 0 0 3.2 5M17 5h3a3 3 0 0 1-3.2 5" stroke="#e8b84b" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M12 14v3M8.5 20h7M10 17h4l.7 3H9.3L10 17Z" fill="#e8b84b" />
    </svg>
  );
}

function Icon({ d }: { d: string }) {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d={d} stroke="#f4fbf5" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const STEPS = [
  {
    n: "01",
    title: "Draft your 5",
    body: "You get 100 budget points and a pool of 10 tokenized stocks — NVDA, COIN, TSLA, AAPL, HOOD and more. Every stock has a points cost, so you can't just pick the five biggest names.",
    icon: "M4 6h16M4 12h16M4 18h10M18 15l2 2 3.5-4",
  },
  {
    n: "02",
    title: "Captain scores 2x",
    body: "Pick one captain. Their points count double — green days make you a genius, red days hurt twice as much. Points come from real price moves: % move × 10, captain doubled.",
    icon: "M12 3l2.5 5.3 5.5.7-4 3.9 1 5.6-5-2.8-5 2.8 1-5.6-4-3.9 5.5-.7L12 3Z",
  },
  {
    n: "03",
    title: "Beat your friends",
    body: "Send a Beat-my-squad link and your friend lands in a head-to-head VS match against you. Or start a private league with a 6-letter code and climb the weekly podium.",
    icon: "M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4ZM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4",
  },
];

export default function LandingPage() {
  return (
    <main className="lp">
      <header className="lp-nav">
        <a className="lp-brand" href="/landing" aria-label="Fantasy Stock League home">
          <span className="lp-crest"><Trophy /></span>
          <span className="lp-wordmark">
            Fantasy Stock League
            <small>Draft stocks like footballers</small>
          </span>
        </a>
        <nav className="lp-nav-links" aria-label="Landing sections">
          <a href="#how">How it works</a>
          <a href="#vs">VS Match</a>
          <a href="#leagues">Leagues</a>
          <a href="#coach">AI Coach</a>
        </nav>
        <a className="lp-btn lp-btn-gold lp-nav-cta" href="/">Launch app</a>
      </header>

      <Ticker />

      <section className="lp-hero">
        <div className="lp-hero-copy">
          <p className="lp-kicker">Week 1 · Farcaster Mini App · Base Stocks Maxxing</p>
          <h1>Draft stocks<br />like <em>footballers.</em></h1>
          <p className="lp-sub">
            Pick your starting 5 tokenized stocks with 100 budget points. Make one your
            captain for double points. Then watch live prices move your score — and
            challenge a friend head-to-head to see whose squad wins the week.
          </p>
          <div className="lp-cta-row">
            <a className="lp-btn lp-btn-gold lp-btn-big" href="/">Launch app</a>
            <a className="lp-btn lp-btn-ghost lp-btn-big" href="#how">How it works</a>
          </div>
          <dl className="lp-stats">
            <div><dt className="lp-num">5</dt><dd>stocks per squad</dd></div>
            <div><dt className="lp-num">100</dt><dd>budget points</dd></div>
            <div><dt className="lp-num">2x</dt><dd>captain points</dd></div>
            <div><dt className="lp-num">10</dt><dd>stocks in the pool</dd></div>
          </dl>
          <p className="lp-fine">Points only. No real money and no real stock buying in v1.</p>
        </div>
        <div className="lp-hero-visual">
          <figure className="lp-phone lp-phone-back">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/landing/draft.svg" alt="Draft tab: picking 5 stocks within a 100 point budget" width={430} height={932} />
          </figure>
          <figure className="lp-phone lp-phone-front">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/landing/squad.svg" alt="Squad tab: five stock cards in formation on a football pitch, captain at the front" width={430} height={932} />
          </figure>
          <p className="lp-caption">Real app screenshots — example squad and points.</p>
        </div>
      </section>

      <section className="lp-section" id="how">
        <p className="lp-kicker lp-center">How it works</p>
        <h2 className="lp-h2">Three steps to matchday</h2>
        <div className="lp-steps">
          {STEPS.map((s) => (
            <article className="lp-step" key={s.n}>
              <div className="lp-step-top">
                <span className="lp-step-icon"><Icon d={s.icon} /></span>
                <span className="lp-step-n lp-num">{s.n}</span>
              </div>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="lp-split" id="vs">
        <div className="lp-split-copy">
          <p className="lp-kicker">Head-to-head</p>
          <h2 className="lp-h2 lp-left">Send a link.<br />Start a VS match.</h2>
          <p>
            Copy your Beat-my-squad link and send it anywhere. Your friend lands straight
            in a VS match: both squads side by side, captains marked, a live points race
            recomputed from current prices — so nobody can fake a score in the link.
          </p>
          <ul className="lp-list">
            <li>Live points race with a leading banner and margin</li>
            <li>They draft their 5 to accept your challenge</li>
            <li>Cast the match on Farcaster or copy a rematch link</li>
          </ul>
          <a className="lp-btn lp-btn-gold" href="/">Challenge a friend</a>
        </div>
        <figure className="lp-phone lp-phone-single">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/landing/vs.svg" alt="VS match screen: two squads side by side with a live points race" width={430} height={932} loading="lazy" />
          <figcaption>Real app screenshot — example match.</figcaption>
        </figure>
      </section>

      <section className="lp-split lp-split-rev" id="leagues">
        <figure className="lp-phone lp-phone-single">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/landing/league.svg" alt="League tab: gold podium, weekly leaderboard and Meme Battle" width={430} height={932} loading="lazy" />
          <figcaption>Real app screenshot — demo rivals are labelled in-app.</figcaption>
        </figure>
        <div className="lp-split-copy">
          <p className="lp-kicker">Private leagues + Meme Battle</p>
          <h2 className="lp-h2 lp-left">Your group chat,<br />on a podium.</h2>
          <p>
            Create a private league, share the 6-letter code, and everyone competes on one
            weekly leaderboard with a gold podium for the top three. Tied on points?
            Settle it in Meme Battle — the community votes.
          </p>
          <ul className="lp-list">
            <li>Private leagues with join codes</li>
            <li>Weekly podium and ranked leaderboard</li>
            <li>Meme Battle voting, streaks and badges</li>
          </ul>
          <a className="lp-btn lp-btn-ghost" href="/">Start a league</a>
        </div>
      </section>

      <section className="lp-split" id="coach">
        <div className="lp-split-copy">
          <p className="lp-kicker">AI Coach</p>
          <h2 className="lp-h2 lp-left">A coach with<br />opinions.</h2>
          <p>
            The AI Coach grades your actual squad A to F, calls out your weak pick, and
            tells you who is carrying the team. Then turn your squad into a shareable
            gold card and cast it on Farcaster — friends draft against you from there.
          </p>
          <ul className="lp-list">
            <li>Squad grade and specific swap advice</li>
            <li>Downloadable squad card image</li>
            <li>One-tap cast with your Beat-my-squad link</li>
          </ul>
          <a className="lp-btn lp-btn-gold" href="/">Get your grade</a>
        </div>
        <figure className="lp-phone lp-phone-single">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/landing/coach.svg" alt="Coach tab: squad card, badges and share buttons" width={430} height={932} loading="lazy" />
          <figcaption>Real app screenshot — example squad.</figcaption>
        </figure>
      </section>

      <section className="lp-final">
        <span className="lp-final-trophy"><Trophy size={44} /></span>
        <h2>Your starting 5 is waiting.</h2>
        <p>
          Draft in under a minute. Captain scores double. Beat your friends before
          Week 1 closes.
        </p>
        <a className="lp-btn lp-btn-gold lp-btn-big" href="/">Launch Fantasy Stock League</a>
        <p className="lp-fine">Points only — no real money, no real stock buying.</p>
      </section>

      <footer className="lp-footer">
        <div className="lp-footer-brand">
          <span className="lp-crest"><Trophy size={22} /></span>
          <div>
            <b>Fantasy Stock League</b>
            <small>Built for Base Stocks Maxxing · Meme and Community Economies</small>
          </div>
        </div>
        <nav className="lp-footer-links" aria-label="Footer">
          <a href="/">Launch app</a>
          <a href="https://github.com/penwright-Akin/Fantasy-league" target="_blank" rel="noreferrer">GitHub repo</a>
          <a href="#how">How it works</a>
        </nav>
        <p className="lp-disclaimer">
          Fantasy Stock League is a points game. It does not sell securities, accept
          deposits, or offer prizes in v1. Stock names and prices are shown for gameplay;
          prices may be live or clearly labelled examples. Demo league entries are
          labelled in-app. Draft lock hashes are ready to anchor on Base Sepolia;
          the badge contract is in the repo pending testnet deployment — no onchain
          transaction is claimed until it happens.
        </p>
      </footer>
    </main>
  );
}
