import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const TICKERS = ["NVDA", "COIN", "TSLA", "AAPL", "HOOD", "MSFT", "AMZN", "META", "GOOGL", "NFLX"];

// Example fallback — clearly labelled as example by the client, never as live.
const EXAMPLE: Record<string, { price: number; changePct: number; spark: number[] }> = {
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

async function fetchQuote(ticker: string) {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${ticker}?range=5d&interval=1d`;
  const res = await fetch(url, {
    headers: { "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36" },
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`quote ${ticker} ${res.status}`);
  const json = await res.json();
  const result = json?.chart?.result?.[0];
  const meta = result?.meta;
  const closes: number[] = (result?.indicators?.quote?.[0]?.close ?? []).filter(
    (v: unknown): v is number => typeof v === "number" && Number.isFinite(v)
  );
  const price = typeof meta?.regularMarketPrice === "number" ? meta.regularMarketPrice : closes[closes.length - 1];
  if (!price || closes.length === 0) throw new Error(`quote ${ticker} empty`);
  // Day change: prefer the exchange-reported percent; otherwise compare
  // against the previous daily close (chartPreviousClose is range-start, not yesterday).
  let changePct: number;
  if (typeof meta?.regularMarketChangePercent === "number") {
    changePct = meta.regularMarketChangePercent;
  } else {
    const prevClose = closes.length > 1 ? closes[closes.length - 2] : price;
    changePct = prevClose > 0 ? ((price - prevClose) / prevClose) * 100 : 0;
  }
  return { price: Math.round(price * 100) / 100, changePct: Math.round(changePct * 100) / 100, spark: closes.slice(-7) };
}

export async function GET() {
  const settled = await Promise.allSettled(TICKERS.map(async (t) => [t, await fetchQuote(t)] as const));
  const quotes: Record<string, { price: number; changePct: number; spark: number[] }> = {};
  let liveCount = 0;
  settled.forEach((r, i) => {
    if (r.status === "fulfilled") {
      quotes[r.value[0]] = r.value[1];
      liveCount++;
    } else {
      quotes[TICKERS[i]] = EXAMPLE[TICKERS[i]];
    }
  });
  const live = liveCount === TICKERS.length;
  return NextResponse.json({
    source: live ? "live" : liveCount > 0 ? "partial" : "example",
    provider: "Yahoo Finance chart API (free, no key)",
    asOf: new Date().toISOString(),
    quotes,
  });
}
