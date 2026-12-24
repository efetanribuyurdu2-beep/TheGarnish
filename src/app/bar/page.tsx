"use client";

import { usePrefs } from "@/lib/prefs";
import { Echo } from "@/components/Echo";
import { MyBar } from "@/components/MyBar";

export default function BarPage() {
  const { t } = usePrefs();
  return (
    <>
      <header className="page-head">
        <h1>{t("nav_bar")}</h1>
        <Echo text={t("nav_bar")} />
        <p>{t("barSub")}</p>
      </header>
      <MyBar />
    </>
  );
}
