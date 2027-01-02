"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

function persistOs(os: "windows" | "mac") {
  document.documentElement.setAttribute("data-os", os);
  try {
    localStorage.setItem("os", os);
  } catch {
    /* ignore quota / private-mode errors */
  }
  document.cookie = `os=${os}; path=/; max-age=31536000; SameSite=Lax`;
}

export function OsToggle() {
  useEffect(() => {
    try {
      const stored = localStorage.getItem("os");
      if (stored === "windows" || stored === "mac") {
        persistOs(stored);
        return;
      }
      const detected = /Mac|iPhone|iPad|iPod/.test(navigator.userAgent) ? "mac" : "windows";
      persistOs(detected);
    } catch {
      /* ignore */
    }
  }, []);

  function toggle() {
    const current = document.documentElement.getAttribute("data-os") === "mac" ? "mac" : "windows";
    persistOs(current === "mac" ? "windows" : "mac");
  }

  return (
    <Button
      className="os-toggle"
      type="button"
      variant="outline"
      aria-label="Switch between Windows and macOS appearance"
      title="Switch between Windows and macOS appearance"
      onClick={toggle}
    >
      <span className="os-toggle-windows">macOS</span>
      <span className="os-toggle-mac">Windows</span>
    </Button>
  );
}
