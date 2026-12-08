"use client";

import { useState, useSyncExternalStore } from "react";
import { Check, Copy, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";

// Copy and share buttons for a link the seller pastes into her chats.
export function CopyLink({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);
  // Known only in the browser, so set after mount to keep hydration clean.
  const canShare = useSyncExternalStore(
    noop,
    () => "share" in navigator,
    () => false,
  );

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.prompt("Copy your link", url);
    }
  }

  return (
    <div className="flex gap-2">
      <Button type="button" size="touch" className="flex-1" onClick={copy}>
        {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
        <span aria-live="polite">{copied ? "Copied" : "Copy link"}</span>
      </Button>
      {canShare && (
        <Button
          type="button"
          size="touch"
          variant="outline"
          className="bg-card"
          aria-label="Share link"
          onClick={() => navigator.share({ title, url }).catch(() => {})}
        >
          <Share2 aria-hidden />
        </Button>
      )}
    </div>
  );
}

const noop = () => () => {};
