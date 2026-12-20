import { appForToken } from "@/lib/verification";
import { appRef } from "@/lib/notify";
import { supabaseAdmin } from "@/lib/supabase";
import { VerifyUploader } from "@/components/VerifyUploader";

export const dynamic = "force-dynamic";
export const metadata = { title: "Upload income documents", robots: { index: false, follow: false } };

export default async function Verify({ params }: { params: Promise<{ token: string }> }) {
  const token = (await params).token;
  const app = await appForToken(token);
  if (!app) {
    return (
      <section className="section"><div className="wrap narrow">
        <h1 className="page-title">This link has expired</h1>
        <p className="lede">Upload links work for 30 days and stop working once your application is decided. Reply to the email we sent you and we&apos;ll send a new one.</p>
      </div></section>
    );
  }
  const { data: docs } = await supabaseAdmin().from("verification_documents").select("original_name, uploaded_at").eq("application_id", app.id).order("uploaded_at");
  const names = (app.students as { first_name: string }[]).map((s) => s.first_name).join(", ");
  return (
    <section className="section">
      <div className="wrap narrow">
        <div className="eyebrow">Application {appRef(app.id)}</div>
        <h1 className="page-title">Upload proof of income</h1>
        <p className="lede">For {names}. Any one of these works:</p>
        <ul>
          <li>Your most recent federal tax return (Form 1040), or</li>
          <li>Your last two pay stubs for each working adult, or</li>
          <li>A benefits letter (SNAP, Medicaid, SSI, or public assistance) from the last 12 months.</li>
        </ul>
        <p className="small muted">You can black out Social Security numbers and bank account numbers; we don&apos;t need them. Files are stored privately and only our scholarship staff can open them.</p>
        <VerifyUploader token={token} existing={(docs || []).map((d) => d.original_name)} />
      </div>
    </section>
  );
}
