import type { Metadata } from "next";
import "./globals.css";

const BASE = "https://fantasy-stock-league-olive.vercel.app";

const frame = {
  version: "next",
  imageUrl: `${BASE}/splash.svg`,
  button: {
    title: "Draft your 5",
    action: {
      type: "launch_frame",
      name: "Fantasy Stock League",
      url: `${BASE}/`,
      splashImageUrl: `${BASE}/splash.svg`,
      splashBackgroundColor: "#041c0f",
    },
  },
};

export const metadata: Metadata = {
  title: "Fantasy Stock League — Draft stocks like footballers",
  description:
    "Draft 5 tokenized stocks with 100 points, pick a 2x captain, climb the weekly league. Points only, no real money. A Farcaster Mini App.",
  icons: { icon: `${BASE}/icon.svg` },
  openGraph: {
    title: "Fantasy Stock League",
    description: "Draft your starting 5. Captain scores double. Beat your friends.",
    images: [`${BASE}/splash.svg`],
  },
  other: {
    "fc:frame": JSON.stringify(frame),
    "fc:miniapp": JSON.stringify(frame),
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
