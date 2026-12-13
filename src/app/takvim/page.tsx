"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { CocktailCard } from "@/components/CocktailCard";
import { Echo } from "@/components/Echo";
import { Countdown, NewYearCardSender } from "@/components/NewYear";
import { Ornament } from "@/components/Ornament";
import { findCocktail } from "@/lib/catalog";
import { adventKey, daysToDoor, DOORS, doorOpen, todaysDoor, type Door } from "@/lib/newyear";
import { usePrefs } from "@/lib/prefs";
import { SEASONS } from "@/lib/seasons";
import { playDoorChime } from "@/lib/sfx";
import { useNow } from "@/lib/useNow";

/**
 * The New Year calendar: 31 doors in a cabinet, one for each day of December (the 31st the
 * biggest). A door opens on its day and stays ajar once opened (prefs.advent[year]); behind it a
 * drink to make tonight, a host's tip or a custom from a corner of the world.
 * The server draws every door shut: only the browser knows the visitor's date.
 */

// where each door hangs in the cabinet (shuffled, as on a real calendar), and the wide ones
const ORDER = [17, 4, 26, 9, 31, 13, 2, 22, 7, 29, 15, 11, 24, 1, 19, 6, 28, 12, 21, 3, 30, 10, 25, 16, 8, 23, 5, 18, 27, 14, 20];
const WIDE = new Set([7, 12, 19, 24, 3, 27]);
// two more on wide screens, so six columns close as evenly as four do on a phone
const WIDE_DESK = new Set([14, 30]);

function Glyph({ kind }: { kind: Door["kind"] }) {
  if (kind === "drink")
    return (
      <svg viewBox="0 0 40 40" aria-hidden>
        <path d="M8 9h24L20 23z" />
        <path d="M20 23v10M13 33h14" />
        <circle cx="27" cy="13" r="2.4" />
      </svg>
    );
  if (kind === "tip")
    return (
      <svg viewBox="0 0 40 40" aria-hidden>
        <path d="M20 5l3.6 9.6L33 15l-7.6 6.2L28 31l-8-5.6L12 31l2.6-9.8L7 15l9.4-.4z" />
      </svg>
    );
  return (
    <svg viewBox="0 0 40 40" aria-hidden>
      <circle cx="20" cy="20" r="13" />
      <path d="M7 20h26M20 7c-6 7-6 19 0 26M20 7c6 7 6 19 0 26" />
    </svg>
  );
}

export default function CalendarPage() {
  const { t, pick, lang, advent, set, ready, sfx } = usePrefs();
  const now = useNow(60_000);
  const key = now ? adventKey(now) : null;
  const opened = useMemo(() => new Set(key ? (advent?.[key] ?? []) : []), [advent, key]);
  const today = now ? todaysDoor(now) : null;
  const [chosen, choose] = useState<number | null>(null);
  const [swinging, swing] = useState<number | null>(null);
  const [note, setNote] = useState<string | null>(null);

  // once the date and the visitor's doors are known, show today's door if it is already open
  useEffect(() => {
    if (ready && today && opened.has(today) && chosen === null) choose(today);
  }, [ready, today, opened, chosen]);

  const tap = (n: number) => {
    if (!now || !key) return;
    if (!doorOpen(n, now)) {
      setNote(t("adventLocked", { n, d: daysToDoor(n, now) }));
      return;
    }
    setNote(null);
    if (!opened.has(n)) {
      if (sfx) playDoorChime();
      swing(n);
      set({ advent: { ...advent, [key]: [...opened, n].sort((a, b) => a - b) } });
      setTimeout(() => swing(null), 900);
    }
    choose(n);
    requestAnimationFrame(() => document.getElementById("kapi")?.scrollIntoView({ behavior: "smooth", block: "nearest" }));
  };

  const door = chosen ? DOORS.find((d) => d.n === chosen) : undefined;
  const closedSeason = now && today === null;
  const season = SEASONS[0];

  return (
    <>
      <header className="page-head">
        <Ornament />
        <span className="eyebrow" lang={lang}>
          {pick(season.name)}
        </span>
        <h1>{t("adventTitle")}</h1>
        <Echo text={t("adventTitle")} />
        <p>{t("adventIntro")}</p>
      </header>

      <section className="adv-top">
        <Countdown big />
        <p className="adv-state" aria-live="polite">
          {!now ? " " : closedSeason ? t("adventClosed", { n: daysToDoor(1, now) }) : note ?? (today && !opened.has(today) ? t("adventPick") : t("adventOpened", { n: opened.size }))}
        </p>
      </section>

      <section className="adv" aria-label={t("adventTitle")}>
        <div className="adv-ribbon v" aria-hidden />
        <div className="adv-ribbon h" aria-hidden />
        {ORDER.map((n) => {
          const d = DOORS.find((x) => x.n === n)!;
          const can = !!now && doorOpen(n, now);
          const open = opened.has(n);
          const state = open ? "open" : can ? "ready" : "shut";
          return (
            <button
              key={n}
              className={`adv-door ${state} ${n === 31 ? "big" : WIDE.has(n) ? "wide" : WIDE_DESK.has(n) ? "wide-d" : ""} ${n === today ? "today" : ""} ${n === swinging ? "swing" : ""} ${n === chosen ? "on" : ""}`}
              onClick={() => tap(n)}
              aria-label={`${t("adventDoor", { n })}${n === today ? ` · ${t("adventToday")}` : ""}`}
              aria-pressed={n === chosen}
            >
              <span className="adv-niche">
                <Glyph kind={d.kind} />
              </span>
              <span className="adv-leaf">
                <b>{n}</b>
                {n === today && !open && <small>{t("adventToday")}</small>}
                {n === 31 && (
                  <svg className="adv-bow" viewBox="0 0 80 40" aria-hidden>
                    <path d="M40 20C30 4 12 4 12 14s18 10 28 6zM40 20c10-16 28-16 28-6s-18 10-28 6z" />
                    <path d="M40 20l-10 18M40 20l10 18" />
                    <circle cx="40" cy="20" r="4" />
                  </svg>
                )}
              </span>
            </button>
          );
        })}
      </section>

      {door && (
        <section id="kapi" className={`adv-panel k-${door.kind}`} aria-live="polite">
          <span className="eyebrow" lang={lang}>
            {t("adventDoor", { n: door.n })} · {door.kind === "drink" ? pick(season.name) : door.kind === "tip" ? t("adventTip") : t("adventCustom")}
          </span>
          {door.kind === "drink" && <DrinkDoor id={door.id} note={pick(door.note)} />}
          {door.kind === "tip" && (
            <>
              <h2>{pick(door.title)}</h2>
              <p>{pick(door.text)}</p>
              {door.href && (
                <Link className="btn ghost" href={door.href}>
                  {t("adventGo")} →
                </Link>
              )}
            </>
          )}
          {door.kind === "custom" && (
            <>
              <h2 lang={lang}>{pick(door.place)}</h2>
              <p>{pick(door.text)}</p>
            </>
          )}
        </section>
      )}

      <NewYearCardSender />
    </>
  );
}

function DrinkDoor({ id, note }: { id: string; note: string }) {
  const { t, creations } = usePrefs();
  const c = findCocktail(id, creations);
  return (
    <div className="adv-drink">
      <p className="adv-note">{note}</p>
      {c && <CocktailCard c={c} />}
      {c && (
        <Link className="btn" href={`/cocktails/${c.id}`}>
          {t("adventRecipe")}
        </Link>
      )}
    </div>
  );
}
