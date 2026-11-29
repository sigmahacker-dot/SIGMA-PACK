// Locks the signed-in areas (dashboard, orders, admin) to Night mode:
// those screens are dense tables/panels designed for the dark theme,
// while the public site carries the Day/Night toggle.

"use client";

import { useEffect } from "react";

export default function ThemeDark() {
  useEffect(() => {
    document.documentElement.dataset.theme = "dark";
  }, []);
  return null;
}
