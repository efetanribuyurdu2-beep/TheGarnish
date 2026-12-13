"use client";

import { useEffect } from "react";
import Link from "next/link";
import { reportError } from "@/lib/count";
import { usePrefs } from "@/lib/prefs";
import { Ornament } from "@/components/Ornament";

/**
 * A page that failed: said in the world's voice, with a way to try again and a way home. The error is
 * written down (src/lib/count.ts; a server error's details stay on the server, its digest comes along).
 */
export default function PageError({ error, retry }: { error: unknown; retry: () => void }) {
  const { t } = usePrefs();
  useEffect(() => {
    const digest = error && typeof error === "object" && "digest" in error ? String((error as { digest: unknown }).digest) : undefined;
    reportError(error, "boundary", digest);
  }, [error]);
  return (
    <section className="page-head error-page" role="alert">
      <h1>{t("errorTitle")}</h1>
      <Ornament />
      <p>{t("errorText")}</p>
      <div className="error-actions">
        <button type="button" className="btn" onClick={() => retry()}>
          {t("errorRetry")}
        </button>
        <Link className="btn ghost" href="/">
          {t("errorHome")}
        </Link>
      </div>
    </section>
  );
}
