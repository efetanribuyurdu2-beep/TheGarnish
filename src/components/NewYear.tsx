"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { worldById } from "@/core/data/worlds";
import { seasonDrinks } from "@/lib/catalog";
import { count } from "@/lib/count";
import { shareCode } from "@/lib/share";
import { useHydrated } from "@/lib/useHydrated";
import { adventKey, cardPath, cleanName, FLAKES, isNewYearDay, newYearMoment, todaysDoor, untilNewYear } from "@/lib/newyear";
import { usePrefs } from "@/lib/prefs";
import { badgeKey } from "@/lib/seasons";
import { playFireworks, playLightsOn } from "@/lib/sfx";
import { useNow } from "@/lib/useNow";
import { useSeason } from "@/lib/useSeason";
import { nameLang } from "@/lib/ui";

/**
 * New Year's Eve over every world (only while the season "yilbasi" is on):
 *  - Snowfall: slow flakes in the world's own ink, behind the page (the garland's companion)
 *  - Countdown: days, hours, minutes and seconds to midnight, in the world's display type
 *  - NewYearMoments (in Shell): the season's opening once per device ("light the lights"),
 *    and the fireworks at midnight (or on the first visit of 1 January)
 * Nothing here reads the clock while the server draws: the visitor's own midnight is known only in the browser.
 */

const LIGHTS = 12;
const GAP = 0.17; // seconds between two lights coming on

/** Snow: drawn on the server from fixed places (FLAKES), falling by CSS alone; off under reduced motion. */
export function Snowfall({ off, dense }: { off?: boolean; dense?: boolean }) {
  const season = useSeason();
  if (!season || season.id !== "yilbasi") return null;
  const flakes = dense ? FLAKES : FLAKES.filter((_, i) => i % 3 !== 2);
  return (
    <div className={`ny-snow ${off ? "off" : ""} ${dense ? "dense" : ""}`} aria-hidden>
      {flakes.map((f, i) => (
        <i
          key={i}
          style={{
            left: `${f.x}%`,
            width: f.size,
            height: f.size,
            opacity: f.o,
            animationDuration: `${f.fall}s`,
            animationDelay: `${f.delay}s`,
            ["--sway" as string]: `${f.sway}px`,
          }}
        />
      ))}
    </div>
  );
}

const pad = (n: number) => String(n).padStart(2, "0");

/** The countdown to the visitor's own midnight. Before the browser knows the time, the tiles show dashes. */
export function Countdown({ big }: { big?: boolean }) {
  const { t, lang } = usePrefs();
  const now = useNow(1000);
  const left = now ? untilNewYear(now) : null;
  const year = now ? newYearMoment(now).getFullYear() : null;
  if (left && left.ms === 0)
    return (
      <div className={`ny-count done ${big ? "big" : ""}`} lang={lang}>
        <b>{t("fireworksTitle")}</b>
        <span>{year}</span>
      </div>
    );
  const cells: [number | null, string][] = [
    [left?.days ?? null, t("countDays")],
    [left?.hours ?? null, t("countHours")],
    [left?.minutes ?? null, t("countMinutes")],
    [left?.seconds ?? null, t("countSeconds")],
  ];
  return (
    <div className={`ny-count ${big ? "big" : ""} ${left ? "" : "waiting"}`} role="timer" aria-live="off" lang={lang}>
      <span className="ny-count-to">{year ? t("countTo", { y: year }) : " "}</span>
      <div className="ny-count-cells">
        {cells.map(([v, label], i) => (
          <span key={i} className="ny-cell">
            <b>{v === null ? "––" : i === 0 ? v : pad(v)}</b>
            <small>{label}</small>
          </span>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────── fireworks (canvas: one layer, no CSS filters)

interface Spark { x: number; y: number; vx: number; vy: number; life: number; max: number; c: string; r: number }
interface Rocket { x: number; y: number; vy: number; top: number; c: string }

function inks(): string[] {
  const cs = getComputedStyle(document.documentElement);
  const get = (v: string, f: string) => cs.getPropertyValue(v).trim() || f;
  return [get("--accent", "#c9a961"), get("--accent2", "#efe6d2"), get("--ink", "#ffffff"), "#fff4d8"];
}

/** A full-screen sky of fireworks for `seconds` (more on every tap); calls onEnd when the last spark fades. */
function Sky({ seconds, burst }: { seconds: number; burst: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const api = useRef<{ fire: (x?: number, y?: number) => void } | null>(null);

  useEffect(() => {
    const cv = ref.current!;
    const g = cv.getContext("2d")!;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    let w = 0;
    let h = 0;
    const size = () => {
      w = cv.clientWidth;
      h = cv.clientHeight;
      cv.width = w * dpr;
      cv.height = h * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();
    window.addEventListener("resize", size);
    const colours = inks();
    const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const sparks: Spark[] = [];
    const rockets: Rocket[] = [];
    const pick = () => colours[Math.floor(Math.random() * colours.length)];
    const explode = (x: number, y: number, c: string) => {
      const n = 46 + Math.floor(Math.random() * 30);
      const speed = 3.4 + Math.random() * 2.8;
      const second = Math.random() < 0.5 ? pick() : c;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + Math.random() * 0.1;
        const s = speed * (0.55 + Math.random() * 0.5);
        const max = 70 + Math.random() * 40;
        sparks.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: max, max, c: i % 3 ? c : second, r: 1.4 + Math.random() * 1.6 });
      }
    };
    const fire = (x?: number, y?: number) => {
      if (x !== undefined && y !== undefined) return explode(x, y, pick());
      rockets.push({ x: w * (0.15 + Math.random() * 0.7), y: h + 10, vy: -(7 + Math.random() * 3.5), top: h * (0.15 + Math.random() * 0.35), c: pick() });
    };
    api.current = { fire };

    if (still) {
      // reduced motion: a few bursts drawn once, standing still
      for (let i = 0; i < 5; i++) {
        const x = w * (0.15 + i * 0.17);
        const y = h * (0.2 + (i % 2) * 0.15);
        const c = colours[i % colours.length];
        g.strokeStyle = c;
        for (let k = 0; k < 24; k++) {
          const a = (k / 24) * Math.PI * 2;
          g.beginPath();
          g.moveTo(x + Math.cos(a) * 10, y + Math.sin(a) * 10);
          g.lineTo(x + Math.cos(a) * 46, y + Math.sin(a) * 46);
          g.stroke();
        }
      }
      return () => window.removeEventListener("resize", size);
    }

    let raf = 0;
    const end = performance.now() + seconds * 1000;
    let next = 0;
    const frame = (ms: number) => {
      if (ms < end && ms > next) {
        fire();
        if (Math.random() < 0.35) fire();
        next = ms + 380 + Math.random() * 520;
      }
      g.globalCompositeOperation = "destination-out";
      g.fillStyle = "rgba(0,0,0,0.16)";
      g.fillRect(0, 0, w, h);
      g.globalCompositeOperation = "source-over";
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.y += r.vy;
        r.vy *= 0.985;
        g.fillStyle = r.c;
        g.fillRect(r.x - 1, r.y, 2, 7);
        if (r.y <= r.top || r.vy > -1.2) {
          explode(r.x, r.y, r.c);
          rockets.splice(i, 1);
        }
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.968;
        s.vy = s.vy * 0.968 + 0.05;
        s.life--;
        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        g.globalAlpha = Math.min(1, (s.life / s.max) * 1.4);
        g.fillStyle = s.c;
        g.beginPath();
        g.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        g.fill();
      }
      g.globalAlpha = 1;
      if (ms < end || sparks.length || rockets.length) raf = requestAnimationFrame(frame);
      else g.clearRect(0, 0, w, h);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", size);
    };
  }, [seconds]);

  // every tap of "raise a glass" sends up a few more
  useEffect(() => {
    if (!burst || !api.current) return;
    for (let i = 0; i < 4; i++) setTimeout(() => api.current?.fire(), i * 180);
  }, [burst]);

  return <canvas ref={ref} className="ny-sky" aria-hidden />;
}

// ─────────────────────────────────────────── the opening and midnight

const automated = () => typeof navigator !== "undefined" && navigator.webdriver;

/** The season's two moments, mounted once in Shell. */
export function NewYearMoments({ hidden }: { hidden?: boolean }) {
  const season = useSeason();
  const { world, ready, gate, sfx, t, pick, lang } = usePrefs();
  const path = usePathname();
  const [show, setShow] = useState<"opening" | "fireworks" | null>(null);
  const [lit, setLit] = useState(false);
  const [burst, setBurst] = useState(0);
  const year = useRef(0);
  const on = season?.id === "yilbasi";

  const close = useCallback(() => {
    setShow(null);
    setLit(false);
  }, []);

  // decide what to show: the fireworks (asked for, at midnight, or on 1 January), else the opening once
  useEffect(() => {
    if (!on || !ready || !world || gate || path?.startsWith("/olcum")) return;
    const q = new URLSearchParams(location.search);
    const now = new Date();
    year.current = newYearMoment(now).getFullYear();
    const seenFw = `garnish:fireworks:${year.current}`;
    const seenOpen = `garnish:opening:${badgeKey(season!)}`;
    const store = (k: string) => {
      try {
        localStorage.setItem(k, "1");
      } catch {}
    };
    const seen = (k: string) => {
      try {
        return !!localStorage.getItem(k);
      } catch {
        return true;
      }
    };
    if (q.has("havaifisek") || q.has("fireworks")) return setShow("fireworks");
    if (q.has("acilis") || q.has("opening")) return setShow("opening");
    if (automated()) return;
    if (isNewYearDay(now) && !seen(seenFw)) {
      store(seenFw);
      return setShow("fireworks");
    }
    if (!isNewYearDay(now) && !seen(seenOpen)) {
      store(seenOpen);
      setShow("opening");
    }
    // midnight: if it falls while the page is open, the sky lights up for everyone on the site
    const ms = newYearMoment(now).getTime() - now.getTime();
    if (ms > 0 && ms < 2 ** 31 - 1) {
      const id = setTimeout(() => {
        store(seenFw);
        setLit(false);
        setShow("fireworks");
      }, ms);
      return () => clearTimeout(id);
    }
  }, [on, ready, world, gate, path, season]);

  // Esc closes
  useEffect(() => {
    if (!show) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [show, close]);

  if (!on || !show || hidden || !world) return null;
  const w = worldById(world);

  if (show === "fireworks")
    return (
      <div className="ny-moment ny-fw" role="dialog" aria-modal="true" aria-label={t("fireworksTitle")}>
        <Sky seconds={26} burst={burst} />
        <div className="ny-fw-card">
          <span className="ny-kicker" lang={nameLang(w.bar)}>
            {pick(w.bar)}
          </span>
          <h2 lang={lang}>{t("fireworksTitle")}</h2>
          <span className="ny-year">{year.current || ""}</span>
          <p>{t("fireworksLine")}</p>
          <div className="row-gap ny-actions">
            <button
              className="btn"
              onClick={() => {
                if (sfx) playFireworks(6);
                setBurst((b) => b + 1);
              }}
            >
              {t("fireworksToast")}
            </button>
            <button className="btn ghost" onClick={close}>
              {t("close")}
            </button>
          </div>
        </div>
      </div>
    );

  return (
    <div className={`ny-moment ny-open ${lit ? "lit" : ""}`} role="dialog" aria-modal="true" aria-label={t("openingKicker")} style={{ ["--n" as string]: LIGHTS, ["--gap" as string]: `${GAP}s` }}>
      <Snowfall dense />
      <div className="ny-open-card">
        <svg className="ny-wire" viewBox="0 0 400 70" preserveAspectRatio="none" aria-hidden>
          <path d="M0 8 Q100 64 200 8 Q300 64 400 8" />
        </svg>
        <div className="ny-bulbs" aria-hidden>
          {Array.from({ length: LIGHTS }, (_, i) => {
            const u = ((i + 0.5) / LIGHTS) * 2;
            const half = u < 1 ? u : u - 1;
            return <i key={i} data-c={i % 3} style={{ left: `${((i + 0.5) / LIGHTS) * 100}%`, top: `${8 + 56 * half * (1 - half) * 2 * 0.5 + 4}%`, ["--i" as string]: i }} />;
          })}
        </div>
        <span className="ny-kicker" lang={lit ? nameLang(w.bar) : lang}>
          {lit ? pick(w.bar) : t("openingKicker")}
        </span>
        {!lit ? (
          <>
            <h2 lang={lang}>{pick(season!.tagline)}</h2>
            <p>{t("openingHint")}</p>
            <button
              className="btn ny-light"
              onClick={() => {
                if (sfx) playLightsOn(LIGHTS, GAP);
                setLit(true);
              }}
            >
              {t("openingLight")}
            </button>
            <button className="ny-skip" onClick={close}>
              {t("openingSkip")}
            </button>
          </>
        ) : (
          <div className="ny-after">
            <h2 lang={lang}>{t("openingTitle")}</h2>
            <span className="ny-year">{year.current || ""}</span>
            <p>{pick(season!.host[w.id])}</p>
            <div className="row-gap ny-actions">
              <Link href="/takvim" className="btn" onClick={close}>
                {t("openingCalendar")}
              </Link>
              <Link href="/season" className="btn ghost" onClick={close}>
                {t("openingMenu")}
              </Link>
            </div>
            <button className="ny-skip" onClick={close}>
              {t("close")}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────── the New Year card (sent from /takvim, /season, the card page)

/** Choose a glass, sign it, send it: the link opens /kart/<code>?ad=<name>, whose preview is the card. */
export function NewYearCardSender({ title }: { title?: string }) {
  const { t, pick, world, palette, lang, zero, traveller } = usePrefs();
  const hydrated = useHydrated();
  const drinks = seasonDrinks("yilbasi");
  const [drink, setDrink] = useState("geri-sayim");
  const [from, setFrom] = useState("");
  const [shown, setShown] = useState("");
  const [copied, setCopied] = useState(false);
  const c = drinks.find((d) => d.id === drink) ?? drinks[0];
  const code = shareCode(c, { world: world ?? "maison", palette, lang, zero });

  // the passport's name signs the card until the visitor types another
  useEffect(() => {
    if (traveller) {
      setFrom((f) => f || traveller);
      setShown((f) => f || cleanName(traveller));
    }
  }, [traveller]);
  // the preview follows the name once typing pauses
  useEffect(() => {
    const id = setTimeout(() => setShown(cleanName(from)), 700);
    return () => clearTimeout(id);
  }, [from]);

  const url = () => location.origin + cardPath(code, from);
  const text = () => (cleanName(from) ? t("cardFor", { name: cleanName(from) }) : t("cardForAnon"));
  const counted = (x: string) => count("share", { d: c.id, x: `ny-${x}` });
  const copy = async () => {
    counted("link");
    try {
      await navigator.clipboard.writeText(url());
    } catch {
      window.prompt(t("copyLink"), url());
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };
  const native = async () => {
    counted("native");
    try {
      await navigator.share({ title: t("openingTitle"), text: text(), url: url() });
    } catch {
      /* closed */
    }
  };
  const canShare = hydrated && typeof navigator.share === "function";

  return (
    <section id="kart" className="ny-send">
      <span className="eyebrow">{title ?? t("cardSend")}</span>
      <p>{t("cardSendSub")}</p>
      <div className="ny-send-grid">
        <img className="ny-send-card" src={`/api/card?c=${encodeURIComponent(code)}&ny=${encodeURIComponent(shown || "1")}`} width={1200} height={630} alt={t("openingTitle")} loading="lazy" />
        <div className="ny-send-form">
          <label>
            <span>{t("cardFrom")}</span>
            <input className="input" value={from} maxLength={32} onChange={(e) => setFrom(e.target.value)} autoComplete="given-name" />
          </label>
          <span className="ny-send-label">{t("cardDrink")}</span>
          <div className="ny-send-drinks" role="radiogroup" aria-label={t("cardDrink")}>
            {drinks.map((d) => (
              <button key={d.id} role="radio" aria-checked={d.id === c.id} className={`chip ${d.id === c.id ? "on" : ""}`} onClick={() => setDrink(d.id)} lang={nameLang(d.name)}>
                {pick(d.name)}
              </button>
            ))}
          </div>
          <div className="row-gap ny-send-actions">
            {canShare && (
              <button className="btn" onClick={native}>
                {t("cardShare")}
              </button>
            )}
            <a className={`btn ${canShare ? "ghost" : ""}`} href={hydrated ? `https://wa.me/?text=${encodeURIComponent(`${text()} ${url()}`)}` : undefined} target="_blank" rel="noopener noreferrer" onClick={() => counted("whatsapp")}>
              WhatsApp
            </a>
            <button className="btn ghost" onClick={copy}>
              {copied ? t("cardCopied") : t("copyLink")}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─────────────────────────────────────────── home: the season takes the stage under the hero

/** On the home page while New Year's Eve is on: the countdown, today's door and the ways in. */
export function NewYearHome() {
  const season = useSeason();
  const { t, pick, lang, advent, world } = usePrefs();
  const now = useNow(60_000);
  if (season?.id !== "yilbasi") return null;
  const today = now ? todaysDoor(now) : null;
  const done = !!(now && today && advent?.[adventKey(now)]?.includes(today));
  const w = worldById(world ?? "maison");
  return (
    <section className="ny-home" aria-label={pick(season.name)}>
      <div className="ny-home-lights" aria-hidden>
        {Array.from({ length: 14 }, (_, i) => (
          <i key={i} data-c={i % 3} style={{ ["--i" as string]: i }} />
        ))}
      </div>
      <span className="ny-kicker" lang={lang}>
        {pick(season.name)} · <span lang={nameLang(w.bar)}>{pick(w.bar)}</span>
      </span>
      <h2>{pick(season.tagline)}</h2>
      <Countdown big />
      <div className="ny-home-ways">
        <Link href="/takvim" className={`ny-door-teaser ${done ? "done" : ""}`}>
          <svg viewBox="0 0 48 56" aria-hidden>
            <rect x="4" y="4" width="40" height="48" rx="3" />
            <path d="M4 28h40M24 4v48" />
            <path d="M24 28c-6-8-14-8-14-3s8 5 14 3zm0 0c6-8 14-8 14-3s-8 5-14 3z" />
          </svg>
          <span>
            <span className="eyebrow">{today ? t("adventTeaser", { n: today }) : t("nav_advent")}</span>
            <b>{today ? (done ? t("adventTeaserDone") : t("adventTeaserLine")) : " "}</b>
          </span>
          <span className="ny-go">{t("openingCalendar")} →</span>
        </Link>
        <div className="row-gap ny-actions">
          <Link href="/season" className="btn">
            {t("openingMenu")}
          </Link>
          <Link href="/takvim#kart" className="btn ghost">
            {t("cardSend")}
          </Link>
        </div>
      </div>
    </section>
  );
}
