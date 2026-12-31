"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { PALETTES, WORLDS, type World } from "@/core/data/worlds";
import { LogoFull, LogoMark } from "@/core/components/Logo";
import { DoorLine, useDoor } from "@/components/JazzDoor";
import { SfxToggle } from "@/components/SfxToggle";
import { findCocktail } from "@/lib/catalog";
import { fontsHref } from "@/lib/fonts";
import { usePrefs } from "@/lib/prefs";
import { loadPic, roomOf, roomThumb, roomUrl } from "@/lib/stage/assets";
import { Stage } from "@/lib/stage/engine";
import { gateScene, TRIO } from "@/lib/stage/scenes";
import { playGuideDone } from "@/lib/sfx";
import { nameLang } from "@/lib/ui";
import type { WorldId } from "@/core/types";

export function LangToggle() {
  const { lang, set } = usePrefs();
  return (
    <div className="lang-toggle" role="group" aria-label="Language">
      {(["tr", "en"] as const).map((l) => (
        <button key={l} className={lang === l ? "on" : ""} onClick={() => set({ lang: l })} aria-pressed={lang === l}>
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

const trioOf = (id: WorldId) => TRIO[id].map((d) => findCocktail(d, [])!);
const LAST = WORLDS.length - 1;
/** the light while the lamps are out, behind the Jazz bar's shut door, and with everything on */
const OUT = 0.24;
const SHUT = 0.62;

interface Seat {
  root: HTMLDivElement;
  stage: Stage;
  /** which world sits here (-1: none yet) */
  i: number;
}

/**
 * The entry. First the lamps are out: the visitor carries a light in the hand over the first bar, says they are of age and
 * turns the lamps on. Then the nine bars stand side by side, each filling the screen; the hand pulls the next one in and
 * its lamps come up as it arrives (scroll-snap moves the page, the rooms' depth opens as they slide past: Stage.slide).
 * Going in is not a curtain: we step up to the bar we are looking at and the page comes up around it (`enter` in prefs);
 * Jazz has its door and its velvet. Three engines are enough for nine rooms: the one in front and its neighbours.
 * Without WebGL or script the slides' own pictures are the rooms.
 */
export function WorldGate() {
  const { t, pick, lang, set, palette, travel, enter, jazzKey, sfx } = usePrefs();
  const tr = lang === "tr";
  const [lit, setLit] = useState(false);
  const [cur, setCur] = useState(0);
  const [cut, setCut] = useState(false);
  const [knocking, setKnocking] = useState(false);
  const [leaving, setLeaving] = useState(false);

  const track = useRef<HTMLDivElement>(null);
  const rooms = useRef<(HTMLDivElement | null)[]>([]);
  const slides = useRef<(HTMLElement | null)[]>([]);
  const seats = useRef<Seat[]>([]);
  const now = useRef({ cur: 0, lit: false, key: jazzKey, leaving: false, wheel: 0, palette });
  now.current = { ...now.current, cur, lit, key: jazzKey, leaving, palette };

  const light = (i: number) => (!now.current.lit ? OUT : WORLDS[i].id === "jazz" && !now.current.key ? SHUT : 1);
  const dress = useCallback((s: Seat, inside = false) => s.i >= 0 && s.stage.show(gateScene(WORLDS[s.i].id, trioOf(WORLDS[s.i].id), light(s.i), !now.current.lit ? "out" : inside ? "inside" : "lit")), []);

  /** the rooms and the words follow the page's own scroll */
  const later = useRef<ReturnType<typeof setTimeout>>(undefined);
  const follow = useCallback((e?: Event | "rest") => {
    const el = track.current;
    if (!el || !seats.current.length) return;
    const at = el.scrollLeft / Math.max(1, el.clientWidth);
    const c = Math.max(0, Math.min(LAST, Math.round(at)));
    let wait = false;
    for (const i of [c, c - 1, c + 1]) {
      if (i < 0 || i > LAST) continue;
      const s = seats.current[i % 3];
      if (s.i === i) continue;
      // the next room but one is made ready once the hand is still
      if (e !== "rest" && Math.abs(i - at) > 0.96) {
        wait = true;
        continue;
      }
      s.i = i;
      const id = WORLDS[i].id;
      s.root.style.left = `${i * 100}%`;
      s.root.dataset.world = id;
      s.stage.slide(i - at);
      s.stage.sleep(false);
      dress(s);
      void s.stage.room(id, roomOf(id, now.current.palette));
    }
    clearTimeout(later.current);
    if (wait) later.current = setTimeout(() => follow("rest"), 170);
    for (const s of seats.current) if (s.i >= 0) s.stage.slide(Math.abs(s.i - at) < 0.002 ? 0 : s.i - at);
    slides.current.forEach((d, i) => {
      if (d && Math.abs(i - at) < 1.3) d.querySelector<HTMLElement>(".gt-words")!.style.setProperty("--o", (i - at).toFixed(3));
    });
    if (c !== now.current.cur) {
      setCur(c);
      setKnocking(false);
    }
  }, [dress]);

  useEffect(() => {
    seats.current = rooms.current.map((root) => {
      const [box] = root!.children as unknown as HTMLElement[];
      const [canvas, bar] = box.children as unknown as [HTMLCanvasElement, HTMLElement];
      const stage = new Stage(root!, box, canvas, bar, "maison");
      stage.sleep(true);
      return { root: root!, stage, i: -1 };
    });
    follow();
    const el = track.current!;
    el.addEventListener("scroll", follow, { passive: true });
    window.addEventListener("resize", follow);
    return () => {
      clearTimeout(later.current);
      el.removeEventListener("scroll", follow);
      window.removeEventListener("resize", follow);
      seats.current.forEach((s) => s.stage.destroy());
      seats.current = [];
    };
  }, [follow]);

  // each bar greets with a phrase on its own instrument
  useEffect(() => {
    if (!lit || !sfx || leaving) return;
    const id = setTimeout(() => playGuideDone(WORLDS[cur].id), 260);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lit, cur]);

  // Maison in another of its stones: its room is drawn again, and the other two are fetched while it is looked at
  useEffect(() => {
    const s = seats.current.find((x) => x.i === 0);
    if (s) void s.stage.room("maison", roomOf("maison", palette));
    if (!lit || cur) return;
    const id = setTimeout(() => PALETTES.forEach((p) => void loadPic(roomUrl(roomOf("maison", p.id), innerWidth >= 860 ? "d" : "p")).catch(() => {})), 1200);
    return () => clearTimeout(id);
  }, [palette, lit, cur]);

  // the lamps, and the door that is opened
  useEffect(() => seats.current.forEach((s) => dress(s)), [lit, jazzKey, dress]);

  // before the lamps: a light in the hand, wandering by itself until it is taken
  useEffect(() => {
    const first = () => seats.current.find((s) => s.i === 0)?.stage;
    if (lit) return first()?.lantern(0.5, 0.5, 0);
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let held = -9999;
    const p = { x: 0.5, y: 0.5 };
    const to = { x: 0.5, y: 0.5 };
    const move = (e: PointerEvent) => {
      held = performance.now();
      to.x = e.clientX / innerWidth;
      to.y = e.clientY / innerHeight;
    };
    const step = (ms: number) => {
      raf = calm ? 0 : requestAnimationFrame(step);
      if (ms - held > 2600) {
        const wide = innerWidth >= 860;
        to.x = (wide ? 0.68 : 0.5) + (wide ? 0.17 : 0.34) * Math.sin(ms / 1900);
        to.y = (wide ? 0.58 : 0.44) + 0.09 * Math.sin(ms / 1300 + 1);
      }
      p.x += (to.x - p.x) * 0.07;
      p.y += (to.y - p.y) * 0.07;
      first()?.lantern(p.x, p.y, 1);
    };
    raf = requestAnimationFrame(step);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", move, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", move);
    };
  }, [lit]);

  const go = useCallback((to: number) => {
    const el = track.current;
    const { cur: c, lit: on, leaving: off } = now.current;
    const i = Math.max(0, Math.min(LAST, to));
    if (!el || !on || off || i === c) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (Math.abs(i - c) === 1 && !calm) return el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
    // further along: the lamps go out here and come up there
    setCut(true);
    setTimeout(() => {
      el.scrollTo({ left: i * el.clientWidth, behavior: "instant" as ScrollBehavior });
      follow();
      setTimeout(() => setCut(false), 90);
    }, 240);
  }, [follow]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      if (e.key === "ArrowRight") go(now.current.cur + 1);
      else if (e.key === "ArrowLeft") go(now.current.cur - 1);
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [go]);
  const wheel = (e: React.WheelEvent) => {
    if (Math.abs(e.deltaY) < 12 || Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.timeStamp - now.current.wheel < 650) return;
    now.current.wheel = e.timeStamp;
    go(now.current.cur + Math.sign(e.deltaY));
  };

  const walkIn = (i: number) => {
    if (leaving) return;
    setLeaving(true);
    const s = seats.current.find((q) => q.i === i);
    if (s) dress(s, true);
    enter(WORLDS[i].id);
  };
  const jazz = WORLDS.find((w) => w.password)!;
  const door = useDoor(jazz, () => travel(jazz.id, { jazzKey: true }));

  const w = WORLDS[cur];
  const cta = (x: World, i: number) => {
    if (x.password && !jazzKey) {
      return knocking && i === cur ? (
        <form
          className={`gt-door ${door.wrong ? "shake" : ""}`}
          onSubmit={(e) => {
            e.preventDefault();
            door.knock();
          }}
        >
          <DoorLine w={x} tries={door.tries} />
          <div>
            <input className="input" value={door.pw} onChange={(e) => door.setPw(e.target.value)} placeholder="• • • • •" autoFocus autoComplete="off" autoCapitalize="characters" aria-label={t("password")} />
            <button className="btn">{t("knock")}</button>
          </div>
        </form>
      ) : (
        <button className="btn" onClick={() => setKnocking(true)}>{t("knock")}</button>
      );
    }
    return <button className="btn" onClick={() => walkIn(i)}>{t("gateIn")}</button>;
  };

  return (
    <div className="gate" data-lit={lit || undefined} data-cut={cut || undefined} data-leaving={leaving || undefined} data-knock={knocking || undefined} role="dialog" aria-modal="true" aria-label={t("chooseWorld")}>
      {lit && [cur - 1, cur, cur + 1].map((i) => WORLDS[i] && <link key={i} rel="stylesheet" href={fontsHref([WORLDS[i].id])} precedence="fonts" />)}
      <div className="gt-track" ref={track} onWheel={wheel} inert={!lit}>
        {WORLDS.map((x, i) => (
          <section key={x.id} data-world={x.id} data-palette={x.id === "maison" ? palette : undefined} className={`gt-slide wc-${x.id} ${i === cur ? "on" : ""}`} ref={(el) => void (slides.current[i] = el)} aria-label={pick(x.name)}>
            <picture className="room-pic">
              <source media="(min-width: 860px)" srcSet={roomUrl(roomOf(x.id, palette), "d")} width={1600} height={1000} />
              <img src={roomUrl(roomOf(x.id, palette), "p")} alt="" width={760} height={1640} loading={i ? "lazy" : "eager"} />
            </picture>
            <div className="gt-words">
              <p className="gt-bar" lang={nameLang(x.bar)}>{pick(x.bar)}</p>
              <h2 className="wc-name" lang={nameLang(x.name)}>{pick(x.name)}</h2>
              <p className="gt-tag">{pick(x.tagline)}</p>
              {x.id === "maison" && (
                <div className="gt-stones" role="group" aria-label={t("palette")}>
                  {PALETTES.map((p) => (
                    <button key={p.id} aria-pressed={palette === p.id} onClick={() => set({ palette: p.id })}>
                      <i style={{ background: `linear-gradient(135deg, ${p.swatch[0]} 50%, ${p.swatch[1]} 50%)` }} />
                      <span lang="en">{pick(p.name)}</span>
                    </button>
                  ))}
                </div>
              )}
              {cta(x, i)}
            </div>
          </section>
        ))}
        {[0, 1, 2].map((k) => (
          <div key={k} className="room gt-room" ref={(el) => void (rooms.current[k] = el)} aria-hidden>
            <div className="room-box">
              <canvas className="room-gl" />
              <div className="room-bar" />
            </div>
            <div className="gt-veil" />
          </div>
        ))}
      </div>

      <header className="gt-top" data-world={w.id} data-palette={w.id === "maison" ? palette : undefined}>
        <span className="gt-brand">
          <LogoMark size={34} />
          <b>GARNISH</b>
        </span>
        <span className="gate-tools">
          <SfxToggle />
          <LangToggle />
        </span>
      </header>

      <nav className="gt-doors" data-world={w.id} data-palette={w.id === "maison" ? palette : undefined} aria-label={t("chooseWorld")} inert={!lit}>
        {WORLDS.map((x, i) => (
          <button key={x.id} className={i === cur ? "on" : ""} aria-current={i === cur || undefined} aria-label={pick(x.name)} onClick={() => go(i)}>
            <img src={roomThumb(roomOf(x.id, palette))} alt="" width={420} height={906} loading="lazy" />
          </button>
        ))}
      </nav>
      <button className="gt-turn prev" data-world={w.id} onClick={() => go(cur - 1)} disabled={!lit || !cur} aria-label={t("gatePrev")}>‹</button>
      <button className="gt-turn next" data-world={w.id} onClick={() => go(cur + 1)} disabled={!lit || cur === LAST} aria-label={t("gateNext")}>›</button>

      <div className="gt-dark" data-world="maison" inert={lit}>
        <div className="gt-logo">
          <LogoFull width={230} />
        </div>
        <div className="gt-ask">
          <h1>{t("gateTitle")}</h1>
          <p>{t("gateText")}</p>
          <button className="btn" onClick={() => setLit(true)}>{t("gateAge")}</button>
          <small>{tr ? "Garnish alkollü içki tarifleri anlatır. Yasal yaşın altındaysan burası sana göre değil." : "Garnish is about cocktails with alcohol. If you are under the legal age, this is not the place for you."}</small>
        </div>
      </div>
    </div>
  );
}
