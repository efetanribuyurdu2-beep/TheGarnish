/**
 * Before first paint (layout's boot script): on the Jazz home page, the first time this visit, the curtains are
 * already closed when the page appears. `html.perde` covers the page in velvet (CSS, "ATMOSPHERE" in globals.css)
 * until the WebGL curtains (Velvet.tsx) are drawn over it, or until the page knows it cannot draw them (Atmos.tsx
 * takes the class away). Not for automated browsers unless asked (?perde=1), nor with reduced motion.
 */
export const CURTAIN_KEY = "garnish:perde";

export const CURTAIN_BOOT = `if(h.dataset.world==="jazz"&&location.pathname==="/"&&!sessionStorage.getItem(${JSON.stringify(CURTAIN_KEY)})&&(!navigator.webdriver||/[?&]perde=1/.test(location.search))&&!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches))h.classList.add("perde");`;
