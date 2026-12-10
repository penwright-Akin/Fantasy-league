"use client";

import { useEffect, useState } from "react";

type Quote = { price: number; changePct: number; spark: number[] };

const TICKERS = ["NVDA", "COIN", "TSLA", "AAPL", "HOOD", "MSFT", "AMZN", "META", "GOOGL", "NFLX"];

// Labelled example values, shown only until/unless the live API answers.
const EXAMPLE: Record<string, Quote> = {
  NVDA: { price: 132.45, changePct: 2.1, spark: [] },
  COIN: { price: 224.18, changePct: -0.8, spark: [] },
  TSLA: { price: 215.6, changePct: 1.4, spark: [] },
  AAPL: { price: 189.32, changePct: 0.6, spark: [] },
  HOOD: { price: 18.72, changePct: -1.2, spark: [] },
  MSFT: { price: 428.1, changePct: 0.9, spark: [] },
  AMZN: { price: 197.4, changePct: 1.1, spark: [] },
  META: { price: 512.3, changePct: -0.4, spark: [] },
  GOOGL: { price: 164.8, changePct: 0.3, spark: [] },
  NFLX: { price: 762.5, changePct: 1.8, spark: [] },
};

export default function Ticker() {
  const [quotes, setQuotes] = useState<Record<string, Quote>>(EXAMPLE);
  const [source, setSource] = useState<"live" | "partial" | "example">("example");

  useEffect(() => {
    fetch("/api/prices")
      .then((r) => r.json())
      .then((data) => {
        if (data?.quotes) {
          setQuotes(data.quotes);
          setSource(data.source === "live" ? "live" : data.source === "partial" ? "partial" : "example");
        }
      })
      .catch(() => setSource("example"));
  }, []);

  const items = [...TICKERS, ...TICKERS];
  return (
    <div className="lp-ticker" aria-label="Stock prices">
      <span className={`lp-ticker-label ${source}`}>
        <span className="lp-dot" />
        {source === "live" ? "Live prices" : source === "partial" ? "Partly live prices" : "Example prices"}
      </span>
      <div className="lp-ticker-viewport">
        <div className="lp-ticker-track">
          {items.map((t, i) => {
            const q = quotes[t];
            if (!q) return null;
            const up = q.changePct >= 0;
            return (
              <span className="lp-ticker-item" key={`${t}-${i}`} aria-hidden={i >= TICKERS.length}>
                <b>{t}</b>
                <span className="lp-num">${q.price.toFixed(2)}</span>
                <span className={`lp-num ${up ? "lp-up" : "lp-down"}`}>
                  {up ? "+" : ""}
                  {q.changePct.toFixed(1)}%
                </span>
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}
