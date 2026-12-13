// A stand-in for Supabase's REST API, for the end-to-end test of counting (tests/e2e/metrics.cjs):
// POST /rest/v1/rpc/<fn> runs the real functions from supabase/migrations/0001_site_metrics.sql in
// PGlite (Postgres in WebAssembly) as Supabase's roles would (the anon key → anon, the service key →
// service_role). GET /__rows shows what was stored, for the test's checks.
//
//   npm i --no-save @electric-sql/pglite   (or PGLITE_MODULE=…)
//   node tests/support/fake-supabase.mjs   (port 4030; FAKE_SB_PORT to change)
import { createServer } from "node:http";
import { readFileSync } from "node:fs";

const { PGlite } = await import(process.env.PGLITE_MODULE ?? "@electric-sql/pglite");
const PORT = Number(process.env.FAKE_SB_PORT ?? 4030);
const ANON = process.env.FAKE_SB_ANON ?? "anon-test-key";
const SERVICE = process.env.FAKE_SB_SERVICE ?? "service-test-key";

const db = new PGlite();
await db.exec(`
  create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
  grant usage on schema public to anon, authenticated, service_role;
  alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
  alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
`);
await db.exec(readFileSync(new URL("../../supabase/migrations/0001_site_metrics.sql", import.meta.url), "utf8"));

const ARGS = { log_site: ["p", "jsonb"], site_stats: ["p_days", "int"] };
let calls = 0;

createServer(async (req, res) => {
  const send = (status, body) => {
    res.writeHead(status, { "content-type": "application/json" });
    res.end(body === undefined ? "" : JSON.stringify(body));
  };
  try {
    if (req.method === "GET" && req.url === "/__rows") {
      const events = (await db.query("select * from public.site_events order by id")).rows;
      const errors = (await db.query("select * from public.site_errors order by first_at")).rows;
      return send(200, { calls, events, errors });
    }
    const m = req.url.match(/^\/rest\/v1\/rpc\/([a-z_]+)$/);
    if (req.method !== "POST" || !m) return send(404, { message: "not found" });
    const key = req.headers.apikey;
    const role = key === SERVICE ? "service_role" : key === ANON ? "anon" : null;
    if (!role || req.headers.authorization !== `Bearer ${key}`) return send(401, { message: "Invalid API key" });
    if (!ARGS[m[1]]) return send(404, { code: "PGRST202", message: "Could not find the function" });
    let raw = "";
    for await (const c of req) raw += c;
    const body = JSON.parse(raw || "{}");
    const [name, type] = ARGS[m[1]];
    calls++;
    await db.exec(`set role ${role}`);
    try {
      const r = await db.query(`select public.${m[1]}($1::${type}) as v`, [type === "jsonb" ? JSON.stringify(body[name]) : body[name]]);
      return send(200, r.rows[0].v);
    } catch (e) {
      return send(/permission denied/.test(e.message) ? 403 : 400, { message: e.message });
    } finally {
      await db.exec("reset role");
    }
  } catch (e) {
    return send(500, { message: String(e) });
  }
}).listen(PORT, "127.0.0.1", () => console.log(`fake supabase on :${PORT}`));
