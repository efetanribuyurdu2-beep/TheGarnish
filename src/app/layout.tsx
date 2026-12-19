import type { Metadata, Viewport } from "next";
import { PrefsProvider } from "@/lib/prefs";
import { ScrollTop } from "@/proto/ScrollTop";
import { Shell } from "@/components/Shell";
import { themeVersion } from "@/lib/themeVersion";
import { PHASE_BOOT } from "@/lib/daytime";
import { SEASON_BOOT, seasonOn } from "@/lib/seasons";
import { COOKIE_BOOT, encodeShown } from "@/lib/prefsCookie";
import { shownNow } from "@/lib/serverPrefs";
import { ERROR_BOOT } from "@/lib/count";
import { CURTAIN_BOOT } from "@/lib/atmos/boot";
import { siteUrl } from "@/lib/siteUrl";
import "@/app/globals.css";
import "@/proto/proto.css";

const BASE_META: Metadata = {
  // absolute URLs for social previews (og:image) and recipe data
  metadataBase: new URL(siteUrl()),
  title: "Garnish — Cocktail Worlds",
  icons: { icon: "/icon.svg", apple: "/pwa-icon/180" },
  appleWebApp: { capable: true, title: "Garnish", statusBarStyle: "black-translucent" },
};

const DESCRIPTION = {
  tr: "Lüks bir kokteyl atlası: dokuz dünya, tadım notlarıyla bir malzeme mahzeni ve kendi imzanı tasarlayacağın bir atölye.",
  en: "A luxury cocktail atlas: nine worlds, a sommelier-style ingredient cellar and an atelier to design your own signature.",
};


/** The server's clock as the server reads it (its own time zone): the date fields, not the moment (see useToday). */
function clockNow(): number[] {
  const d = new Date();
  return [d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes()];
}

export async function generateMetadata(): Promise<Metadata> {
  const { lang } = await shownNow();
  return { ...BASE_META, description: DESCRIPTION[lang] };
}

export const viewport: Viewport = { themeColor: "#0b0b0b", viewportFit: "cover" };

// Before first paint: errors from here on wait for the page to wake up (src/lib/count.ts), the saved
// world (no colour flash), the cookie for visitors from before it (src/lib/prefsCookie.ts), the hour, the season and
// Jazz's closed curtains (src/lib/atmos/boot.ts).
const boot = `try{${ERROR_BOOT}}catch(e){}try{var p=JSON.parse(localStorage.getItem("garnish:prefs:v1")||"{}");var h=document.documentElement;h.dataset.world=p.world||"maison";h.dataset.palette=p.palette||"noir";if(p.lang)h.lang=p.lang;${COOKIE_BOOT}}catch(e){}try{var h=document.documentElement;${PHASE_BOOT}}catch(e){}try{var h=document.documentElement;${SEASON_BOOT}}catch(e){}try{var h=document.documentElement;${CURTAIN_BOOT}}catch(e){}try{var m=/[?&]proto=([ABC0])/.exec(location.search);if(m)sessionStorage.setItem("garnish:proto",m[1]);var v=sessionStorage.getItem("garnish:proto");if(v&&v!=="0")document.documentElement.dataset.proto=v;}catch(e){}`;

const THEME_V = themeVersion();

/**
 * The page is drawn on the server in the visitor's world and language (the `garnish` cookie;
 * a first visit in the language the browser asks for), so the recipe is in the HTML. The
 * fonts and theme of that world only are linked (WorldAssets, from Shell).
 */
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const shown = await shownNow();
  return (
    <html lang={shown.lang} data-world={shown.world ?? "maison"} data-palette={shown.palette} data-time="dusk" data-shown={encodeShown(shown)} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <script dangerouslySetInnerHTML={{ __html: boot }} />
      </head>
      <body>
        <PrefsProvider initial={shown} season={seasonOn()?.id} now={clockNow()}>
          <Shell themeV={THEME_V}>{children}</Shell>
          <ScrollTop />
        </PrefsProvider>
      </body>
    </html>
  );
}
