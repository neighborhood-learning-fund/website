import { EXPERIMENT, getMode } from "@/lib/ab";
import { isAdmin } from "@/lib/admin";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";
export const metadata = { title: "A/B test", robots: { index: false, follow: false } };

type Row = {
  variant: "A" | "B"; visitors: number; avg_sections: number; reached_end: number;
  any_cta: number; donate_cta: number; families_cta: number; signups: number; median_seconds: number | null;
};

// Two-sided p-value for a difference between two proportions.
function pValue(x1: number, n1: number, x2: number, n2: number): number | null {
  if (n1 < 1 || n2 < 1) return null;
  const p = (x1 + x2) / (n1 + n2);
  const se = Math.sqrt(p * (1 - p) * (1 / n1 + 1 / n2));
  if (!se) return null;
  const z = Math.abs(x1 / n1 - x2 / n2) / se;
  // Normal tail via the Abramowitz-Stegun erf approximation.
  const t = 1 / (1 + 0.3275911 * (z / Math.SQRT2));
  const erf = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-(z * z) / 2);
  return 1 - erf;
}

const pct = (x: number, n: number) => (n ? `${((100 * x) / n).toFixed(1)}%` : "–");

export default async function AbAdmin({ searchParams }: { searchParams: Promise<{ wrong?: string }> }) {
  const { wrong } = await searchParams;
  if (!process.env.ADMIN_KEY) {
    return <section className="section"><div className="wrap narrow"><h1 className="page-title">A/B test</h1><p className="lede">Add an ADMIN_KEY environment variable in Vercel (at least 16 characters), then redeploy to open this page.</p></div></section>;
  }
  if (!(await isAdmin())) {
    return (
      <section className="section"><div className="wrap narrow">
        <h1 className="page-title">A/B test</h1>
        <form method="post" action="/api/admin/login" className="form" style={{ maxWidth: 420 }}>
          <div className="field"><label htmlFor="key">Admin key</label><input id="key" name="key" type="password" autoComplete="current-password" required /></div>
          {wrong && <p className="error" role="alert">That key didn&apos;t match.</p>}
          <button className="btn">Open stats</button>
        </form>
      </div></section>
    );
  }

  const mode = await getMode();
  const { data } = await supabaseAdmin().rpc("ab_stats", { p_experiment: EXPERIMENT });
  const rows = (data || []) as Row[];
  const A = rows.find((r) => r.variant === "A");
  const B = rows.find((r) => r.variant === "B");
  const metrics: { label: string; get: (r: Row) => number; rate: boolean }[] = [
    { label: "Clicked any button or link to another page", get: (r) => r.any_cta, rate: true },
    { label: "Clicked Give / Get notified", get: (r) => r.donate_cta, rate: true },
    { label: "Clicked a families link", get: (r) => r.families_cta, rate: true },
    { label: "Scrolled to the footer", get: (r) => r.reached_end, rate: true },
    { label: "Signed up anywhere on the site (any form)", get: (r) => r.signups, rate: true },
  ];
  const modeLabel = mode === "test" ? "Testing: half see A, half see B" : `Everyone sees version ${mode}`;

  return (
    <section className="section">
      <div className="wrap">
        <div className="eyebrow">Homepage A/B test</div>
        <h1 className="page-title">Version A vs. version B</h1>
        <p className="lede">No test is running right now: both versions look the same. To start a new test, add version B&apos;s change in components/HomeExperiment.tsx and give the experiment a new name in lib/ab.ts.</p>
        <div className="card" style={{ margin: "24px 0 32px" }}>
          <p style={{ marginTop: 0 }}><strong>Now live:</strong> {modeLabel}</p>
          <form method="post" action="/api/admin/ab-mode" className="btn-row" style={{ marginTop: 8 }}>
            <button name="mode" value="test" className={`btn ${mode === "test" ? "" : "secondary"}`}>Run the 50/50 test</button>
            <button name="mode" value="A" className={`btn ${mode === "A" ? "" : "secondary"}`}>Everyone sees A</button>
            <button name="mode" value="B" className={`btn ${mode === "B" ? "" : "secondary"}`}>Everyone sees B</button>
          </form>
          <p className="small muted" style={{ marginBottom: 0 }}>Stats below count only visitors who arrived while the 50/50 test was running, so forcing one version doesn&apos;t skew them. Changes take up to 30 seconds.</p>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>Measure</th><th>A</th><th>B</th><th>Difference real?</th></tr></thead>
            <tbody>
              <tr><td>Visitors</td><td>{A?.visitors ?? 0}</td><td>{B?.visitors ?? 0}</td><td></td></tr>
              {metrics.map((m) => {
                const nA = A?.visitors ?? 0, nB = B?.visitors ?? 0;
                const xA = A ? m.get(A) : 0, xB = B ? m.get(B) : 0;
                const p = pValue(xA, nA, xB, nB);
                const verdict = nA < 100 || nB < 100 ? "Need 100+ visitors each" : p !== null && p < 0.05 ? `Yes (p = ${p.toFixed(3)})` : `Not yet (p = ${p?.toFixed(2) ?? "–"})`;
                return <tr key={m.label}><td>{m.label}</td><td>{pct(xA, nA)} <span className="muted small">({xA})</span></td><td>{pct(xB, nB)} <span className="muted small">({xB})</span></td><td>{verdict}</td></tr>;
              })}
              <tr><td>Average sections seen (of 7)</td><td>{A?.avg_sections ?? "–"}</td><td>{B?.avg_sections ?? "–"}</td><td></td></tr>
              <tr><td>Median seconds on the page</td><td>{A?.median_seconds ?? "–"}</td><td>{B?.median_seconds ?? "–"}</td><td></td></tr>
            </tbody>
          </table>
        </div>
        <p className="small muted" style={{ marginTop: 16 }}>
          Anonymous: each visitor gets a random id in a cookie and keeps the same version on return visits. Bots are not counted.
          &quot;Difference real?&quot; uses a two-proportion test; treat p under 0.05 with at least a few hundred visitors per version as a real difference.
        </p>
      </div>
    </section>
  );
}
