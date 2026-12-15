import { cookies } from "next/headers";
import Link from "next/link";
import { COCKTAILS } from "@/core/data/cocktails";
import { INGREDIENTS } from "@/core/data/ingredients";
import { WORLDS } from "@/core/data/worlds";
import { canRead, canWrite, readStats, type Ret, type SiteStats } from "@/lib/metricsStore";
import { keyReady, MIN_KEY, OLCUM_COOKIE, signedIn } from "@/lib/olcumKey";
import { PAGE_ITEMS } from "@/lib/pages";
import { tr as translate } from "@/lib/ui";
import { Daily, ThisDevice, type DayCol } from "@/app/olcum/parts";

/**
 * Ölçüm: the owner's numbers (roadmap 0.6). How the site is used, counted without knowing anyone
 * (src/lib/count.ts → /api/olay → supabase/migrations/0001_site_metrics.sql), and the errors visitors
 * meet. Behind a key the owner sets on the server (OLCUM_KEY); never in the menu, the sitemap or a
 * search engine. Turkish only, like Venue's panel, and always in Maison's black and gold whatever
 * world the owner is in.
 */
export const dynamic = "force-dynamic";

const PERIODS = [7, 30, 90] as const;
const TZ = "Europe/Istanbul";
const n = (x: number) => x.toLocaleString("tr-TR");
const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);

const PAGE_LABEL: Record<string, string> = {
  "/": "Ana sayfa",
  "/cocktails/[id]": "Bir içkinin sayfası",
  "/cellar/[id]": "Bir şişenin sayfası",
  "/r/[code]": "Paylaşılan tarif",
  "/offline": "Çevrimdışı sayfası",
  "/other": "Bulunamayan sayfa",
  ...Object.fromEntries(PAGE_ITEMS.map(([href, key]) => [href, translate("tr", key)])),
};
const DEVICE: Record<string, string> = { phone: "Telefon", tablet: "Tablet", desktop: "Bilgisayar" };
const LANG: Record<string, string> = { tr: "Türkçe", en: "İngilizce" };
const BROWSER: Record<string, string> = { chrome: "Chrome", safari: "Safari", firefox: "Firefox", edge: "Edge", samsung: "Samsung Internet", opera: "Opera", inapp: "Uygulama içi (Instagram, WhatsApp…)", other: "Diğer" };
const ACTION: Record<string, string> = {
  make: "“Yap”a basıldı",
  fav: "Bir içki kaydedildi",
  share: "Paylaşıldı",
  create: "Atölyede imza tasarlandı",
  music: "Müzik açıldı",
  pdf: "PDF menü indirildi",
  fal: "İçki falına bakıldı",
  zero: "0% açıldı",
  travel: "Dünya değiştirildi",
  search: "Arama yapıldı",
};
const CHANNEL: Record<string, string> = { link: "Bağlantı kopyalandı", native: "Telefonun paylaş menüsü", card: "Kart indirildi", whatsapp: "WhatsApp", x: "X" };
const ERROR_KIND: Record<string, string> = { client: "Tarayıcı", boundary: "Sayfa açılamadı", server: "Sunucu" };

const worldName = (id: string | null) => (id ? (WORLDS.find((w) => w.id === id)?.name.tr ?? id) : "");
const drinkName = (id: string) => COCKTAILS.find((c) => c.id === id)?.name.tr ?? id;
const istanbulDay = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
const dayLabel = (iso: string, long = false) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("tr-TR", long ? { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" } : { day: "numeric", month: "short", timeZone: "UTC" });
const when = (iso: string) => new Date(iso).toLocaleString("tr-TR", { timeZone: TZ, day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export default async function Olcum({ searchParams }: { searchParams: Promise<{ gun?: string; yanlis?: string }> }) {
  const sp = await searchParams;
  const days = PERIODS.find((d) => String(d) === sp.gun) ?? 30;
  const jar = await cookies();
  const inside = signedIn(jar.get(OLCUM_COOKIE)?.value);

  let body: React.ReactNode;
  if (!keyReady() || !canWrite() || !canRead()) body = <Setup />;
  else if (!inside) body = <KeyForm days={days} wrong={sp.yanlis} />;
  else {
    const s = await readStats(days);
    if (s === "missing") body = <Note title="Veritabanı hazır değil">Ölçüm tabloları henüz yok: <code>supabase/migrations/0001_site_metrics.sql</code> uygulanınca bu sayfa kendiliğinden dolar.</Note>;
    else if (!s) body = <Note title="Sayılar şu an okunamadı">Veritabanı yanıt vermedi. Biraz sonra yeniden deneyin; ücretsiz plandaki bir proje bir hafta kullanılmazsa uyur.</Note>;
    else body = s.first ? <Report s={s} /> : <NoVisits />;
  }

  return (
    <div className="olcum">
      <header className="ol-head">
        <div>
          <p className="ol-eyebrow">Site nasıl kullanılıyor</p>
          <h1>Ölçüm</h1>
        </div>
        {inside && (
          <div className="ol-head-tools">
            <nav className="ol-seg" aria-label="Dönem">
              {PERIODS.map((d) => (
                <Link key={d} href={`/olcum?gun=${d}`} className={d === days ? "on" : ""} aria-current={d === days ? "page" : undefined}>
                  {d} gün
                </Link>
              ))}
            </nav>
            <form action="/api/olcum" method="post">
              <button className="ol-link" name="out" value="1">
                Çıkış
              </button>
            </form>
          </div>
        )}
      </header>
      {inside && <ThisDevice />}
      {body}
      <p className="ol-privacy">
        Sayım adsızdır: ad, e-posta, IP adresi, çerez ya da cihaz kimliği tutulmaz. Bir ziyaret, aynı tarayıcı sekmesinde geçen süredir; bir cihaz yalnızca ilk geldiği günü hatırlar (geri dönüşü saymak için) ve bunu binlerce kişi paylaşır. Ziyaretçi altbilgiden sayımı kapatabilir; tarayıcısı “izlenme” istemezse (GPC, DNT) yalnızca hatalar gelir. Kayıtlar 13 ayda, hatalar 3 ayda silinir.
      </p>
    </div>
  );
}

function Note({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="ol-card">
      <h2>{title}</h2>
      <p className="ol-hint">{children}</p>
    </section>
  );
}

/** What the server still needs, named without values. */
function Setup() {
  const rows: [string, boolean, string][] = [
    ["SUPABASE_URL", !!(process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL), "Supabase projesinin adresi (Vercel ↔ Supabase bağlantısı kendisi yazar)"],
    ["SUPABASE_ANON_KEY", canWrite(), "Sayımları yazmak için (herkese açık anahtar)"],
    ["SUPABASE_SERVICE_ROLE_KEY", canRead(), "Bu sayfanın sayıları okuması için (gizli, yalnızca sunucuda)"],
    ["OLCUM_KEY", keyReady(), `Bu sayfanın anahtarı: sizin seçtiğiniz, en az ${MIN_KEY} karakter`],
  ];
  return (
    <section className="ol-card">
      <h2>Ölçüm henüz bağlı değil</h2>
      <p className="ol-hint">Site sayımı gönderiyor, ama sunucu onları bir yere yazamıyor. Vercel’de projenin ortam değişkenleri (Settings → Environment Variables):</p>
      <ul className="ol-setup">
        {rows.map(([name, ok, what]) => (
          <li key={name} data-ok={ok || undefined}>
            <span aria-hidden>{ok ? "✓" : "○"}</span>
            <code>{name}</code>
            <small>
              {ok ? "var · " : "eksik · "}
              {what}
            </small>
          </li>
        ))}
      </ul>
      <p className="ol-hint">Sonra veritabanında bir kez <code>supabase/migrations/0001_site_metrics.sql</code> çalıştırılır.</p>
    </section>
  );
}

function KeyForm({ days, wrong }: { days: number; wrong?: string }) {
  return (
    <section className="ol-card ol-key">
      <h2>Anahtar</h2>
      <p className="ol-hint">Bu sayfa yalnızca sitenin sahibi için. Sunucuda tanımladığınız anahtarı yazın; bu tarayıcı 30 gün hatırlar.</p>
      <form action="/api/olcum" method="post">
        <input type="hidden" name="gun" value={days} />
        <input className="ol-input" type="password" name="key" autoComplete="current-password" required minLength={MIN_KEY} aria-label="Anahtar" />
        <button className="ol-btn">Aç</button>
      </form>
      {wrong && <p className="ol-msg">{wrong === "cok" ? "Çok fazla yanlış deneme: on dakika sonra yeniden deneyin." : "Anahtar yanlış."}</p>}
    </section>
  );
}

function NoVisits() {
  return (
    <section className="ol-card">
      <h2>İlk ziyareti bekliyoruz</h2>
      <p className="ol-hint">Ziyaretçiler siteyi açtıkça burada görecekleriniz:</p>
      <ul className="ol-plain">
        <li>Kaç ziyaret, kaç cihaz; ertesi gün, bir hafta ve bir ay sonra kaçı geri geldi</li>
        <li>Dünyalar, en çok bakılan ve yapılan içkiler, aramalar ve hiçbir şey bulamayanlar</li>
        <li>Telefon mu bilgisayar mı, dil, 0%, ana ekran uygulaması, ziyaretin nereden geldiği</li>
        <li>Ziyaretçilerin karşılaştığı hatalar, sayfa ve tarayıcısıyla</li>
      </ul>
    </section>
  );
}

function Delta({ now, before }: { now: number; before: number }) {
  if (!before) return <small>önceki dönemle karşılaştırma yok</small>;
  const d = Math.round(((now - before) / before) * 100);
  return (
    <small className={d > 0 ? "ol-up" : d < 0 ? "ol-down" : undefined}>
      {d > 0 ? "▲" : d < 0 ? "▼" : "•"} önceki döneme göre {d > 0 ? "+" : d < 0 ? "−" : ""}%{Math.abs(d)}
    </small>
  );
}

function Bars({ rows, tight, empty }: { rows: { key: string; name: React.ReactNode; value: number; shown?: string; note?: React.ReactNode }[]; tight?: boolean; empty: string }) {
  if (!rows.length) return <p className="ol-hint">{empty}</p>;
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <ol className={`ol-bars${tight ? " tight" : ""}`}>
      {rows.map((r) => (
        <li key={r.key}>
          <span className="ol-bar-name">{r.name}</span>
          <span className="ol-bar-track" aria-hidden>
            <span className="ol-bar" style={{ width: `${(r.value / max) * 100}%` }} />
          </span>
          <span className="ol-bar-value">
            {r.shown ?? n(r.value)}
            {r.note && <em> · {r.note}</em>}
          </span>
        </li>
      ))}
    </ol>
  );
}

function RetTile({ label, r, hint }: { label: string; r: Ret; hint: string }) {
  return (
    <div className="ol-stat">
      <span>{label}</span>
      <strong>{r.of ? `%${pct(r.back, r.of)}` : "—"}</strong>
      <small>{r.of ? `${n(r.of)} yeni cihazdan ${n(r.back)}` : "henüz ölçülecek kadar eski ziyaret yok"}</small>
      <small>{hint}</small>
    </div>
  );
}

const cell = (r: Ret | null) => (r && r.of ? `%${pct(r.back, r.of)}` : "—");
const cellNote = (r: Ret | null) => (r && r.of ? `${r.back}/${r.of}` : "");

function Report({ s }: { s: SiteStats }) {
  // one column per day of the period, the empty days too (Istanbul days, as the database counts them)
  const by = new Map(s.daily.map((d) => [d.day, d]));
  const now = Date.now();
  const cols: DayCol[] = [];
  for (let k = s.days - 1; k >= 0; k--) {
    const day = istanbulDay(new Date(now - k * 86_400_000));
    const d = by.get(day);
    cols.push({ day, label: dayLabel(day), long: dayLabel(day, true), visits: d?.visits ?? 0, people: d?.people ?? 0, views: d?.views ?? 0 });
  }
  // devices a day over the days counting has run: a month that started last week is not divided by 30
  const firstDay = s.first ? istanbulDay(new Date(s.first)) : cols[0].day;
  const counted = Math.max(1, Math.min(s.days, cols.length - cols.findIndex((c) => c.day >= firstDay)));
  const worldsSeen = s.worlds.reduce((a, w) => a + w.visits, 0);
  const deviceTotal = s.devices.reduce((a, d) => a + d.visits, 0);
  const langTotal = s.langs.reduce((a, d) => a + d.visits, 0);
  const makes = s.actions.find((a) => a.kind === "make")?.n ?? 0;
  const bottle = (id: string) => INGREDIENTS.find((i) => i.id === id)?.name.tr;

  return (
    <>
      <section className="ol-card ol-summary" aria-label="Özet">
        <div className="ol-stat">
          <span>Ziyaret</span>
          <strong>{n(s.visits)}</strong>
          <Delta now={s.visits} before={s.prev.visits} />
        </div>
        <div className="ol-stat">
          <span>Günde cihaz</span>
          <strong>{n(Math.round(s.people / counted))}</strong>
          {counted < s.days ? <small>ölçüm {n(counted)} gündür açık</small> : <Delta now={s.people} before={s.prev.people} />}
        </div>
        <div className="ol-stat">
          <span>İçki sayfası</span>
          <strong>{n(s.drinkViews)}</strong>
          <small>ziyaretlerin %{pct(s.viewers, s.visits)}’i bir içki açtı</small>
        </div>
        <div className="ol-stat">
          <span>“Yap”</span>
          <strong>{n(makes)}</strong>
          <small>içki sayfalarının %{pct(makes, s.drinkViews)}’inde</small>
        </div>
      </section>

      <section className="ol-card">
        <p className="ol-eyebrow">Geri gelenler</p>
        <h2>İlk gelişten sonra yeniden gelen cihazlar</h2>
        <div className="ol-summary ol-ret">
          <RetTile label="1. gün" r={s.retention.d1} hint="ertesi gün yeniden geldi" />
          <RetTile label="7. gün" r={s.retention.d7} hint="hedef ≥ %20 (TestFlight, yol haritası 2.5)" />
          <RetTile label="30. gün" r={s.retention.d30} hint="bir ay sonra yeniden geldi" />
        </div>
        {s.retention.cohorts.length > 0 && (
          <details className="ol-table">
            <summary>İlk geldikleri haftaya göre</summary>
            <div className="ol-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Hafta</th>
                    <th>Yeni cihaz</th>
                    <th>1. gün</th>
                    <th>7. gün</th>
                    <th>30. gün</th>
                  </tr>
                </thead>
                <tbody>
                  {s.retention.cohorts.map((c) => (
                    <tr key={c.week}>
                      <td>{dayLabel(c.week)} haftası</td>
                      <td>{n(c.size)}</td>
                      {[c.d1, c.d7, c.d30].map((r, k) => (
                        <td key={k}>
                          {cell(r)} <small>{cellNote(r)}</small>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        )}
        <p className="ol-hint ol-after">Bir cihaz yalnızca ilk geldiği günü hatırlar; tam 1, 7 ve 30 gün sonra yeniden geldiyse sayılır. Oran, o günü çoktan geçmiş son {s.days} günün yeni cihazlarından hesaplanır.</p>
      </section>

      <Daily days={cols} />

      <div className="ol-grid">
        <section className="ol-card">
          <p className="ol-eyebrow">Dünyalar</p>
          <h2>Hangi dünyada geziyorlar</h2>
          <Bars
            empty="Henüz yok."
            rows={s.worlds.map((w) => ({
              key: w.world,
              name: worldName(w.world),
              value: w.visits,
              shown: `%${pct(w.visits, worldsSeen)}`,
              note: w.travels ? `${n(w.travels)} yolculuk` : undefined,
            }))}
          />
        </section>
        <section className="ol-card">
          <p className="ol-eyebrow">Sayfalar</p>
          <h2>En çok açılanlar</h2>
          <Bars empty="Henüz yok." tight rows={s.pages.slice(0, 12).map((p) => ({ key: p.page, name: PAGE_LABEL[p.page] ?? p.page, value: p.views }))} />
        </section>
      </div>

      <section className="ol-card">
        <p className="ol-eyebrow">İçkiler</p>
        <h2>En çok bakılanlar ve yapılanlar</h2>
        <Bars
          empty="Bu dönemde henüz bir içki sayfası açılmadı."
          rows={s.drinks.slice(0, 15).map((d) => ({
            key: d.id,
            name: <Link href={`/cocktails/${d.id}`}>{drinkName(d.id)}</Link>,
            value: d.views,
            note: [d.makes && `${n(d.makes)} yap`, d.favs && `${n(d.favs)} kayıt`, d.shares && `${n(d.shares)} paylaşım`].filter(Boolean).join(" · ") || undefined,
          }))}
        />
      </section>

      <section className="ol-card">
        <p className="ol-eyebrow">Arama · {n(s.searchTotal)}</p>
        <h2>Ne arıyorlar</h2>
        <div className="ol-grid ol-inner">
          <div>
            <h3>En çok arananlar</h3>
            {s.searches.length ? (
              <ul className="ol-list">
                {s.searches.slice(0, 15).map((x) => (
                  <li key={x.q}>
                    <span>{x.q}</span>
                    <strong>
                      {n(x.times)} <small>· {n(x.results)} sonuç</small>
                    </strong>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="ol-hint">Henüz arama yok.</p>
            )}
          </div>
          <div>
            <h3>Arandı, bulunamadı</h3>
            {s.missed.length ? (
              <>
                <ul className="ol-chips">
                  {s.missed.map((x) => (
                    <li key={x.q}>
                      {x.q} <small>{n(x.times)}</small>
                    </li>
                  ))}
                </ul>
                <p className="ol-hint ol-after">Hiçbir dünyada içki bulamayan aramalar: sıradaki tariflerin listesi (yol haritası 1.7).{s.missed.some((x) => bottle(x.q)) ? " Bazıları kilerde bir şişe olarak var." : ""}</p>
              </>
            ) : (
              <p className="ol-hint">Her arama bir şey buldu.</p>
            )}
          </div>
        </div>
      </section>

      <div className="ol-grid">
        <section className="ol-card">
          <p className="ol-eyebrow">Ziyaretçiler</p>
          <h2>Cihaz ve dil</h2>
          <Bars empty="Henüz yok." tight rows={s.devices.map((d) => ({ key: d.device, name: DEVICE[d.device] ?? d.device, value: d.visits, shown: `%${pct(d.visits, deviceTotal)}` }))} />
          <div className="ol-gap" />
          <Bars empty="" tight rows={s.langs.map((l) => ({ key: l.lang, name: LANG[l.lang] ?? l.lang, value: l.visits, shown: `%${pct(l.visits, langTotal)}` }))} />
          <ul className="ol-list ol-after">
            <li>
              <span>Ana ekran uygulamasından</span>
              <strong>%{pct(s.app, s.visits)}</strong>
            </li>
            <li>
              <span>0% açık gezenler</span>
              <strong>%{pct(s.zero, s.visits)}</strong>
            </li>
          </ul>
        </section>
        <section className="ol-card">
          <p className="ol-eyebrow">Nereden</p>
          <h2>Ziyaretler nereden geliyor</h2>
          <Bars empty="Henüz bir siteden ya da kampanyadan gelen yok (doğrudan gelenler sayılmaz)." tight rows={s.refs.slice(0, 10).map((r) => ({ key: r.ref, name: r.ref.replace(/^utm:/, "kampanya: "), value: r.visits }))} />
          <h3 className="ol-h3">Tarayıcı</h3>
          <Bars empty="Henüz yok." tight rows={s.browsers.map((b) => ({ key: b.browser, name: BROWSER[b.browser] ?? b.browser, value: b.visits }))} />
        </section>
      </div>

      <section className="ol-card">
        <p className="ol-eyebrow">Ne yaptılar</p>
        <h2>Eylemler</h2>
        <div className="ol-grid ol-inner">
          <ul className="ol-list">
            {s.actions.map((a) => (
              <li key={a.kind}>
                <span>{ACTION[a.kind] ?? a.kind}</span>
                <strong>
                  {n(a.n)} <small>· {n(a.visits)} ziyaret</small>
                </strong>
              </li>
            ))}
            {!s.actions.length && <li className="ol-hint">Henüz yok.</li>}
          </ul>
          <div>
            <h3>Paylaşım yolu</h3>
            {s.shares.length ? (
              <ul className="ol-list">
                {s.shares.map((x) => (
                  <li key={x.channel}>
                    <span>{CHANNEL[x.channel] ?? x.channel}</span>
                    <strong>{n(x.n)}</strong>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="ol-hint">Henüz paylaşım yok.</p>
            )}
          </div>
        </div>
      </section>

      <Errors s={s} />
    </>
  );
}

function Errors({ s }: { s: SiteStats }) {
  return (
    <section className="ol-card" id="hatalar">
      <p className="ol-eyebrow">Hatalar · {n(s.errorTotal)}</p>
      <h2>Ziyaretçilerin karşılaştığı hatalar</h2>
      {s.errors.length ? (
        <div className="ol-scroll">
          <table className="ol-errors">
            <thead>
              <tr>
                <th>Son</th>
                <th>Kaç kez</th>
                <th>Nerede</th>
                <th>Hata</th>
              </tr>
            </thead>
            <tbody>
              {s.errors.map((e) => (
                <tr key={e.fp}>
                  <td>{when(e.last)}</td>
                  <td>
                    {n(e.count)}
                    {e.days > 1 && <small> · {e.days} gün</small>}
                  </td>
                  <td>
                    {ERROR_KIND[e.kind] ?? e.kind}
                    <small>
                      {[e.page && (PAGE_LABEL[e.page] ?? e.page), worldName(e.world), e.browser && (BROWSER[e.browser] ?? e.browser)].filter(Boolean).join(" · ")}
                    </small>
                  </td>
                  <td>
                    <code className="ol-msgline">{e.message}</code>
                    <small>
                      {[e.release && `sürüm ${e.release}`, e.digest && `digest ${e.digest}`].filter(Boolean).join(" · ")}
                    </small>
                    {e.stack && (
                      <details>
                        <summary>Yığın</summary>
                        <pre>{e.stack}</pre>
                      </details>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="ol-hint">Bu dönemde hata yok.</p>
      )}
      <p className="ol-hint ol-after">Aynı hata aynı yerden gelirse günde bir satır olur ve sayılır. Sunucu hatalarının ayrıntısı Vercel günlüklerinde, “digest” ile bulunur.</p>
    </section>
  );
}
