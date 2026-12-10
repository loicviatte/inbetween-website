"use client";

import { useState } from "react";
import { rank as t } from "@/content/home";

/** Referral link + copy button + share links (WhatsApp, X, Email). */
export function RankClient({ referralUrl }: { referralUrl: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(referralUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard needs https or localhost; the link stays visible to copy by hand.
    }
  }

  const shareText = encodeURIComponent(t.shareText);
  const shareUrl = encodeURIComponent(referralUrl);

  return (
    <>
      <div className="wb-form">
        <span className="rk-link" title={referralUrl}>
          <span>{referralUrl.replace(/^https?:\/\//, "")}</span>
        </span>
        <button type="button" className="wb-gold rk-copy" onClick={copy}>
          <span aria-live="polite">{copied ? t.copied : t.copy}</span>
        </button>
      </div>
      <div className="rk-share">
        <a className="wb-ghost" href={`https://wa.me/?text=${shareText}%20${shareUrl}`} target="_blank" rel="noopener noreferrer">
          {t.share.whatsapp}
        </a>
        <a className="wb-ghost" href={`https://twitter.com/intent/tweet?text=${shareText}&url=${shareUrl}`} target="_blank" rel="noopener noreferrer">
          {t.share.x}
        </a>
        <a className="wb-ghost" href={`mailto:?subject=${encodeURIComponent(t.emailSubject)}&body=${shareText}%20${shareUrl}`}>
          {t.share.email}
        </a>
      </div>
    </>
  );
}
