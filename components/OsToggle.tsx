"use client";

import { useEffect } from "react";
import { HoverTip } from "@/components/HoverTip";
import { MacIcon, WindowsIcon } from "@/components/ToolbarIcons";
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
    <HoverTip label="Switch Windows and macOS appearance">
      <Button
        className="icon-btn os-toggle"
        type="button"
        variant="outline"
        size="icon"
        aria-label="Switch between Windows and macOS appearance"
        onClick={toggle}
      >
        <span className="os-toggle-windows">
          <MacIcon />
        </span>
        <span className="os-toggle-mac">
          <WindowsIcon />
        </span>
      </Button>
    </HoverTip>
  );
}
