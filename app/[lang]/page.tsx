import { notFound, redirect } from "next/navigation";

export const dynamicParams = false;
export function generateStaticParams() {
  return [{ lang: "es" }, { lang: "zh" }];
}

export default async function LangHome({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (lang !== "es" && lang !== "zh") notFound();
  redirect(`/${lang}/guides`);
}
