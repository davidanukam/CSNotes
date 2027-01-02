"use client";

import { useEffect, useState } from "react";
import { HoverTip } from "@/components/HoverTip";
import { SidebarIcon } from "@/components/ToolbarIcons";
import { Button } from "@/components/ui/button";

function sidebarCollapsed() {
  return document.documentElement.getAttribute("data-sidebar") === "collapsed";
}

function persistSidebar(collapsed: boolean) {
  const root = document.documentElement;
  if (collapsed) root.setAttribute("data-sidebar", "collapsed");
  else root.removeAttribute("data-sidebar");
  try {
    localStorage.setItem("sidebar", collapsed ? "collapsed" : "open");
  } catch {
    /* ignore quota / private-mode errors */
  }
}

export function SidebarToggle() {
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("sidebar") === "collapsed";
      persistSidebar(stored);
      setCollapsed(stored);
    } catch {
      setCollapsed(sidebarCollapsed());
    }
  }, []);

  function toggle() {
    const next = !sidebarCollapsed();
    persistSidebar(next);
    setCollapsed(next);
  }

  return (
    <HoverTip label={collapsed ? "Show sidebar" : "Hide sidebar"}>
      <Button
        className="icon-btn sidebar-toggle"
        type="button"
        variant="outline"
        size="icon"
        aria-label={collapsed ? "Show sidebar" : "Hide sidebar"}
        aria-pressed={collapsed}
        aria-controls="explorer-sidebar"
        onClick={toggle}
      >
        <SidebarIcon />
      </Button>
    </HoverTip>
  );
}
