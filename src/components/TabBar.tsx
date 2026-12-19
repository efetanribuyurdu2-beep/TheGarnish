"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { TABS, tabOf, type TabId } from "@/lib/nav";
import { usePrefs } from "@/lib/prefs";

/**
 * The phone's bottom bar (≤760px): Keşfet · Tarifler · Atölye · Barım · Defter. It
 * wears the world's band along its top edge, like the header along its bottom, and is
 * made of the world's material (lacquer, kilim, glass, mahogany, hinoki, leather,
 * carved wood, frost, cellar stone). The tab you are in sits on the world's plate,
 * raised above the bar (a gilded octagon, a kilim lozenge, an orb in its orbit, a
 * brass marquee, a hanko, a riveted disc, a carved shield, an ice hexagon, a majolica
 * tile: "TAB BAR" in globals.css and each world.css), and the plate slides to the next
 * tab. Every other page still lives in the Garnish menu.
 */
export function TabBar() {
  const path = usePathname();
  const { pick, lang, t } = usePrefs();
  const on = tabOf(path);
  const i = Math.max(0, TABS.findIndex((tab) => tab.id === on));
  return (
    <nav className="tabbar" aria-label={t("menu")}>
      <span className="tab-rail" aria-hidden style={{ "--i": i } as React.CSSProperties}>
        <span className="tab-plate">
          <i />
        </span>
      </span>
      {TABS.map((tab) => (
        <Link
          key={tab.id}
          href={tab.href}
          className={`tab ${on === tab.id ? "on" : ""}`}
          aria-current={path === tab.href ? "page" : on === tab.id ? "true" : undefined}
        >
          <TabIcon id={tab.id} />
          <span lang={lang}>{pick(tab.label)}</span>
        </Link>
      ))}
    </nav>
  );
}

const S = { fill: "none", stroke: "currentColor", strokeWidth: 1.4, strokeLinecap: "round", strokeLinejoin: "round" } as const;

function TabIcon({ id }: { id: TabId }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden>
      {ICON[id]}
    </svg>
  );
}

const ICON: Record<TabId, React.ReactNode> = {
  // a compass rose
  discover: (
    <>
      <circle {...S} cx="12" cy="12" r="9.3" />
      <path {...S} d="M12 5.6 L14.3 12 L12 18.4 L9.7 12 Z" strokeWidth="1.1" />
      <path d="M12 5.6 L14.3 12 H9.7 Z" fill="currentColor" />
      <path {...S} d="M12 1.8 V3.2 M12 20.8 V22.2 M1.8 12 H3.2 M20.8 12 H22.2" strokeWidth="1.1" />
    </>
  ),
  // a folded menu card
  recipes: (
    <>
      <path {...S} d="M5 3.5 H15.2 L19 7.3 V20.5 H5 Z" />
      <path {...S} d="M15.2 3.5 V7.3 H19" strokeWidth="1.1" />
      <path {...S} d="M8.2 10.5 H15.8 M8.2 13.5 H15.8 M8.2 16.5 H12.8" strokeWidth="1.1" />
    </>
  ),
  // a cobbler shaker
  atelier: (
    <>
      <path {...S} d="M10.2 2.8 H13.8 V5.2 H10.2 Z" />
      <path {...S} d="M9 5.2 H15 L15.8 8.2 H8.2 Z" />
      <path {...S} d="M8.2 8.2 L9.3 20.6 Q12 21.6 14.7 20.6 L15.8 8.2" />
      <path {...S} d="M8.7 12.4 H15.3" strokeWidth="1" opacity="0.7" />
    </>
  ),
  // two bottles on a shelf
  bar: (
    <>
      <path {...S} d="M6.6 9.6 C6.6 8 7.9 7.4 7.9 5.8 V3 H10.3 V5.8 C10.3 7.4 11.6 8 11.6 9.6 V20.2 H6.6 Z" />
      <path {...S} d="M13.2 11.6 C13.2 10.2 14.5 9.7 14.5 8.4 V6.6 H16.7 V8.4 C16.7 9.7 18 10.2 18 11.6 V20.2 H13.2 Z" />
      <path {...S} d="M6.6 13 H11.6 M13.2 14.4 H18" strokeWidth="1" opacity="0.7" />
      <path {...S} d="M3.5 20.6 H20.5" />
    </>
  ),
  // a notebook with a ribbon
  journal: (
    <>
      <path {...S} d="M6 3.2 H17.2 A1.4 1.4 0 0 1 18.6 4.6 V20.8 H7.4 A1.4 1.4 0 0 1 6 19.4 Z" />
      <path {...S} d="M8.8 3.2 V20.8" strokeWidth="1.1" />
      <path {...S} d="M12.4 3.2 V9.6 L13.9 8.3 L15.4 9.6 V3.2" strokeWidth="1.1" />
    </>
  ),
};
