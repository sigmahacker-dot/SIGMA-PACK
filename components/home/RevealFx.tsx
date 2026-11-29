// Scroll-reveal: adds .inview to .reveal elements as they enter the viewport.
// The hidden start state only applies once JS marks <html> with .js-reveal,
// so content is never invisible when JS is unavailable.

"use client";

import { useEffect } from "react";

export default function RevealFx() {
  useEffect(() => {
    document.documentElement.classList.add("js-reveal");
    const els = Array.from(document.querySelectorAll(".reveal"));
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("inview"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("inview");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.1 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return null;
}
