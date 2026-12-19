"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/** Prototype: a new page opens at its top. Next.js scrolls a soft navigation's segment "into view", which from a
 *  scrolled menu left the drink's name under the header (≈ 110–134 px down). Back and forward keep their place. */
export function ScrollTop() {
  const path = usePathname();
  const popped = useRef(false);
  useEffect(() => {
    const pop = () => { popped.current = true; };
    addEventListener("popstate", pop);
    return () => removeEventListener("popstate", pop);
  }, []);
  useEffect(() => {
    if (popped.current) { popped.current = false; return; }
    if (!document.documentElement.dataset.proto || location.hash) return;
    window.scrollTo(0, 0);
  }, [path]);
  return null;
}
