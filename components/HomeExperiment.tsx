"use client";

import { useEffect } from "react";

// Homepage A/B testing framework. Assigns each visitor version A or B and logs
// anonymous interactions to /api/ab for the stats page at /admin/ab.
// No test is running: both versions currently look the same.
export function HomeExperiment() {
  useEffect(() => {
    let alive = true;
    let maxSection = 0;
    const start = Date.now();
    let hiddenAt = 0;
    let hiddenTotal = 0;
    let sentTime = false;
    const root = document.documentElement;

    const send = (event: string, detail?: string | number) => {
      const body = JSON.stringify({ event, detail: detail ?? null });
      if (event === "time" && navigator.sendBeacon) {
        navigator.sendBeacon("/api/ab", new Blob([body], { type: "application/json" }));
      } else {
        fetch("/api/ab", { method: "POST", body, keepalive: true, headers: { "Content-Type": "application/json" } }).catch(() => {});
      }
    };

    const sections = Array.from(document.querySelectorAll<HTMLElement>("main > section"));
    const footer = document.querySelector("footer");
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          if (e.target === footer) { send("end"); io.unobserve(footer!); continue; }
          const i = sections.indexOf(e.target as HTMLElement) + 1;
          if (i > maxSection) { maxSection = i; if (i > 1) send("section", i); }
        }
      },
      { threshold: 0.5 },
    );

    const onClick = (ev: MouseEvent) => {
      const a = (ev.target as HTMLElement).closest("a");
      if (!a) return;
      const href = a.getAttribute("href") || "";
      const m = href.match(/^\/(donate|families|providers|tutors|faq|about)/);
      if (m) send("cta", m[1]);
    };

    const sendTime = () => {
      if (sentTime) return;
      sentTime = true;
      const secs = Math.round((Date.now() - start - hiddenTotal) / 1000);
      send("time", Math.min(secs, 3600));
    };
    const onVis = () => {
      if (document.visibilityState === "hidden") { hiddenAt = Date.now(); sendTime(); }
      else if (hiddenAt) { hiddenTotal += Date.now() - hiddenAt; hiddenAt = 0; }
    };

    fetch("/api/ab", { cache: "no-store" })
      .then((r) => r.json())
      .then(({ variant }: { variant: "A" | "B" }) => {
        if (!alive) return;
        // To test something new, apply version B's change here, e.g.
        // if (variant === "B") root.classList.add("home-b");
        root.dataset.variant = variant;
        send("view");
        sections.forEach((s) => io.observe(s));
        if (footer) io.observe(footer);
        document.addEventListener("click", onClick);
        document.addEventListener("visibilitychange", onVis);
        window.addEventListener("pagehide", sendTime);
      })
      .catch(() => {});

    return () => {
      alive = false;
      sendTime();
      io.disconnect();
      document.removeEventListener("click", onClick);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pagehide", sendTime);
    };
  }, []);
  return null;
}
