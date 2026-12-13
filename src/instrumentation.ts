import type { Instrumentation } from "next";

/**
 * Server errors (roadmap 0.6): a page or route that fails on the server is written down like the
 * browser's errors (src/lib/metrics.ts errorRecord, the route's template instead of its address,
 * Next's digest to find it in the logs). Nothing about the request is kept: not its address, query
 * or headers.
 */
export const onRequestError: Instrumentation.onRequestError = async (err, _request, context) => {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { errorRecord, routeTemplate } = await import("@/lib/metrics");
  const { store } = await import("@/lib/metricsStore");
  const digest = typeof err === "object" && err !== null && "digest" in err ? String((err as { digest: unknown }).digest) : undefined;
  const r = errorRecord(err, "server", { p: routeTemplate(context.routePath), v: (process.env.GARNISH_RELEASE || "dev").slice(0, 12), g: digest });
  if (r) await store({ errors: [r], events: [] });
};
