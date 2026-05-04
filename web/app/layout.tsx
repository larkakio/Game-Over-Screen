import type { Metadata } from "next";
import { Orbitron, Share_Tech_Mono } from "next/font/google";
import { headers } from "next/headers";
import { cookieToInitialState } from "wagmi";
import "./globals.css";
import { config } from "@/lib/wagmi/config";
import { Providers } from "@/components/providers";

const site =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://game-over-screen.vercel.app";
const baseAppId = process.env.NEXT_PUBLIC_BASE_APP_ID ?? "";

const orbitron = Orbitron({
  variable: "--font-orbitron",
  subsets: ["latin"],
  weight: ["400", "700", "900"],
});

const shareTech = Share_Tech_Mono({
  variable: "--font-share-mono",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: "Game Over Screen",
  description:
    "Cyberpunk swipe arcade on Base — stabilize the matrix, one gesture at a time.",
  openGraph: {
    title: "Game Over Screen",
    description: "Neon swipe survival — daily check-in on Base.",
    url: site,
    images: [
      {
        url: "/app-thumbnail.jpg",
        width: 1910,
        height: 1000,
        alt: "Game Over Screen — neon cyberpunk banner",
      },
    ],
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const h = await headers();
  const cookie = h.get("cookie") ?? undefined;
  const initialState = cookieToInitialState(config, cookie);

  return (
    <html
      lang="en"
      className={`${orbitron.variable} ${shareTech.variable} h-full`}
    >
      <head>
        <meta name="base:app_id" content={baseAppId} />
      </head>
      <body className="min-h-dvh antialiased">
        <Providers initialState={initialState}>{children}</Providers>
      </body>
    </html>
  );
}
