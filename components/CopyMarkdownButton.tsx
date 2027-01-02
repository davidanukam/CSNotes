"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export function CopyMarkdownButton({ markdown }: { markdown: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(markdown);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <Button className="copy-btn" type="button" variant="outline" onClick={copy}>
      {copied ? "Copied" : "Copy markdown"}
    </Button>
  );
}
