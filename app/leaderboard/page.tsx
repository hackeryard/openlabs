import { Metadata } from "next";
import LeaderboardClient from "./LeaderboardClient";

export const revalidate = 3600; // 1 hour cache

const SITE_URL = "https://www.openlabs.org.in";

export const metadata: Metadata = {
  title: "Global STEM XP Leaderboard | Top Student Scientists | OpenLabs",
  description:
    "View live global and subject-specific XP rankings across Physics, Chemistry, Biology, Mathematics, and Computer Science on OpenLabs.",
  alternates: {
    canonical: `${SITE_URL}/leaderboard`,
  },
  openGraph: {
    title: "Global STEM XP Leaderboard | OpenLabs",
    description:
      "Track top student researchers across all 5 STEM disciplines on OpenLabs.",
    url: `${SITE_URL}/leaderboard`,
    type: "website",
    images: [
      {
        url: "/images/og-image.svg",
        width: 1200,
        height: 630,
        alt: "OpenLabs Global STEM Leaderboard",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Global STEM XP Leaderboard | OpenLabs",
    description:
      "Complete interactive labs and earn XP to climb the OpenLabs rankings.",
    images: ["/images/twitter-image.svg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function LeaderboardPage() {
  return <LeaderboardClient />;
}
