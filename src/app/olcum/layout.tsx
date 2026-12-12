import type { Metadata } from "next";

// the owner's numbers: not for search engines, not in the menu or the sitemap
export const metadata: Metadata = { title: "Ölçüm · Garnish", robots: { index: false, follow: false } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
