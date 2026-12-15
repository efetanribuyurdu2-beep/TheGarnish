"use client";

import { useState } from "react";
import type { World } from "@/core/data/worlds";
import { rightPassword } from "@/lib/door";
import { usePrefs } from "@/lib/prefs";

/**
 * The speakeasy's door (Jazz Bar). The password stays as a ritual but locks
 * nothing (roadmap 0.5): every Jazz recipe is open from any world, the door only
 * keeps the look of the place for those who knock. First the man at the door
 * waits, after the first wrong try he gives the hint, after the second he
 * whispers the word itself.
 */


export function useDoor(w: World | undefined, open: () => void) {
  const [pw, setPw] = useState("");
  const [tries, setTries] = useState(0);
  const [wrong, setWrong] = useState(false);
  const knock = () => {
    if (!w?.password) return;
    if (rightPassword(pw, w.password.answer)) return open();
    setTries((n) => n + 1);
    setWrong(true);
    setTimeout(() => setWrong(false), 700);
  };
  const reset = () => {
    setPw("");
    setTries(0);
  };
  return { pw, setPw, tries, wrong, knock, reset };
}

/** What the man at the door says, by how many wrong tries there have been. */
export function DoorLine({ w, tries }: { w: World; tries: number }) {
  const { t, pick } = usePrefs();
  if (!w.password) return null;
  return (
    <>
      <p className="hint" aria-live="polite">
        {tries === 0 ? t("doorAsk") : tries === 1 ? pick(w.password.hint) : t("doorWhisper", { answer: w.password.said })}
      </p>
      {tries === 1 && <p className="hint warn">{t("passwordWrong")}</p>}
    </>
  );
}
