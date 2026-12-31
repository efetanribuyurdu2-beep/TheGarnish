"use client";

import { fitWord } from "@/lib/ui";
import { usePrefs } from "@/lib/prefs";
import { Echo } from "@/components/Echo";
import { MyBar } from "@/components/MyBar";

export default function BarPage() {
  const { t } = usePrefs();
  return (
    <MyBar>
      <header className="detail-head">
        <h1 style={fitWord(t("nav_bar"))}>{t("nav_bar")}</h1>
        <Echo text={t("nav_bar")} />
        <p>{t("barSub")}</p>
      </header>
    </MyBar>
  );
}
