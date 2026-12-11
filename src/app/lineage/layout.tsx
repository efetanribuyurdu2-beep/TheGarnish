import { pageMeta } from "@/lib/serverPrefs";

// the page's title and description in the visitor's language (its line in the Garnish menu)
export const generateMetadata = () => pageMeta("/lineage");

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
