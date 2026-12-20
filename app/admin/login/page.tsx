import { redirect } from "next/navigation";
import { staffName } from "@/lib/admin";

export const dynamic = "force-dynamic";
export const metadata = { title: "Staff sign in", robots: { index: false, follow: false } };

export default async function Login({ searchParams }: { searchParams: Promise<{ wrong?: string; next?: string }> }) {
  const { wrong, next } = await searchParams;
  const dest = next && next.startsWith("/admin") ? next : "/admin";
  if (await staffName()) redirect(dest);
  return (
    <section className="section">
      <div className="wrap narrow">
        <div className="eyebrow">Staff only</div>
        <h1 className="page-title">Sign in</h1>
        {!process.env.ADMIN_KEY ? (
          <p className="lede">The dashboard is locked until an ADMIN_KEY environment variable (at least 16 characters) is added in Vercel and the site is redeployed.</p>
        ) : (
          <form method="post" action="/api/admin/login" className="form" style={{ maxWidth: 420 }}>
            <input type="hidden" name="next" value={dest} />
            <div className="field"><label htmlFor="name">Your name</label><input id="name" name="name" required autoComplete="name" placeholder="Shown in the audit log" /></div>
            <div className="field"><label htmlFor="key">Admin key</label><input id="key" name="key" type="password" autoComplete="current-password" required /></div>
            {wrong && <p className="error" role="alert">That key didn&apos;t match.</p>}
            <button className="btn">Sign in</button>
          </form>
        )}
      </div>
    </section>
  );
}
