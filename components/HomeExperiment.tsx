"use client";

import { useEffect } from "react";

// Homepage A/B test. A = normal scrolling. B = each scroll moves to the next section.
// Logs anonymous interactions to /api/ab for the stats page.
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

    // Version B on a mouse or trackpad: one wheel gesture = one section, like a swipe.
    // Touch screens use the CSS snap points directly. Sections taller than the screen
    // scroll normally until their edge, so nothing gets skipped.
    let locked = false, lockStart = 0, lastWheel = 0;
    const targets = [...sections, ...(footer ? [footer as HTMLElement] : [])];
    const headerH = () => (document.querySelector(".header") as HTMLElement | null)?.offsetHeight ?? 76;
    const onWheel = (e: WheelEvent) => {
      const now = Date.now();
      if (locked) {
        if (now - lockStart > 650 && now - lastWheel > 180) locked = false;
        else { lastWheel = now; e.preventDefault(); return; }
      }
      if (Math.abs(e.deltaY) < 2 || e.ctrlKey) return;
      const dir = e.deltaY > 0 ? 1 : -1;
      const pad = headerH();
      const tops = targets.map((t, i) => (i === 0 ? 0 : t.getBoundingClientRect().top + window.scrollY - pad));
      let i = 0;
      tops.forEach((t, k) => { if (t <= window.scrollY + 4) i = k; });
      const r = targets[i].getBoundingClientRect();
      if (dir > 0 && r.bottom > window.innerHeight + 4) return;
      if (dir < 0 && window.scrollY > tops[i] + 4) return;
      const next = i + dir;
      if (next < 0 || next >= targets.length) return;
      e.preventDefault();
      locked = true; lockStart = now; lastWheel = now;
      window.scrollTo({ top: tops[next], behavior: "smooth" });
    };

    fetch("/api/ab", { cache: "no-store" })
      .then((r) => r.json())
      .then(({ variant }: { variant: "A" | "B" }) => {
        if (!alive) return;
        if (variant === "B") {
          root.classList.add("snap-scroll");
          window.addEventListener("wheel", onWheel, { passive: false });
        }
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
      root.classList.remove("snap-scroll");
      window.removeEventListener("wheel", onWheel);
      document.removeEventListener("click", onClick);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pagehide", sendTime);
    };
  }, []);
  return null;
}
