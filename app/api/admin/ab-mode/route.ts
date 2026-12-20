import { setMode, type Mode } from "@/lib/ab";
import { isAdmin } from "@/lib/admin";

export const runtime = "nodejs";

export async function POST(req: Request) {
  if (!(await isAdmin())) return new Response("Not allowed", { status: 403 });
  const form = await req.formData();
  const mode = String(form.get("mode"));
  if (!["test", "A", "B"].includes(mode)) return new Response("Bad mode", { status: 400 });
  await setMode(mode as Mode);
  return Response.redirect(new URL("/admin/ab", req.url), 303);
}
