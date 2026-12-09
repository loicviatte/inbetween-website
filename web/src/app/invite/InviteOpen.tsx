"use client";

import { useState } from "react";

// The public TestFlight link (beta). Android builds are invite-only for now.
const IOS_URL = "https://testflight.apple.com/join/Sr4gwH9Q";

export function InviteOpen({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* the code stays on screen to type */
    }
  }

  if (!code) {
    return (
      <section className="rp">
        <p className="rp-eyebrow">
          <span className="rp-dash" aria-hidden="true" />
          Partner invite
        </p>
        <h1 className="rp-title">This invite link looks incomplete</h1>
        <p className="rp-lead">
          Ask your partner to send it again from InBetween, or to read you the code. It
          looks like <strong>THEO-4K7Q2X</strong>.
        </p>
        <a className="rp-submit" href={IOS_URL}>
          Get InBetween
        </a>
      </section>
    );
  }

  const appUrl = `inbetween://invite?code=${encodeURIComponent(code)}`;

  return (
    <section className="rp iv">
      <p className="rp-eyebrow">
        <span className="rp-dash" aria-hidden="true" />
        Partner invite
      </p>
      <h1 className="rp-title">Your partner added you to InBetween</h1>
      <p className="rp-lead">
        The lessons you take together are already in their app. Join with this code and
        they&rsquo;re yours too: what your coach asked you to work on, and how it goes.
      </p>

      <div className="iv-code" aria-label="Your invite code">
        <span className="iv-code-text">{code}</span>
        <button type="button" className="iv-copy" onClick={copy}>
          {copied ? "Copied" : "Copy"}
        </button>
      </div>

      <a className="rp-submit rp-open" href={appUrl}>
        Open in InBetween
      </a>

      <h2 className="iv-h2">Don&rsquo;t have the app yet?</h2>
      <ol className="iv-steps">
        <li>
          On iPhone, <a href={IOS_URL}>get InBetween</a> (it installs through Apple&rsquo;s
          TestFlight while we&rsquo;re in beta). On Android, ask your coach for access.
        </li>
        <li>
          Open it and tap <strong>I have a code</strong>.
        </li>
        <li>
          Enter <strong>{code}</strong> and create your account.
        </li>
      </ol>
      <p className="iv-note">
        The code works once and stops working if your partner ends the couple.
      </p>

      <style>{`
      .iv-code {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid rgba(255, 255, 255, 0.14);
        border-radius: 14px;
        padding: 6px 6px 6px 18px;
        margin: 0 0 16px;
      }
      .iv-code-text {
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 20px;
        font-weight: 600;
        letter-spacing: 0.08em;
        color: var(--ink-50);
        overflow-wrap: anywhere;
      }
      .iv-copy {
        flex: none;
        min-height: 44px;
        padding: 0 18px;
        border: 0;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.1);
        color: var(--ink-50);
        font: inherit;
        font-size: 14px;
        font-weight: 600;
        cursor: pointer;
      }
      .iv-copy:hover {
        background: rgba(255, 255, 255, 0.16);
      }
      .iv-copy:focus-visible {
        outline: 2px solid var(--gold-400);
        outline-offset: 2px;
      }
      .iv-h2 {
        font-size: 15px;
        font-weight: 700;
        color: var(--ink-50);
        margin: 40px 0 14px;
      }
      .iv-steps {
        margin: 0;
        padding-left: 20px;
        display: grid;
        gap: 10px;
        font-size: 15px;
        line-height: 1.55;
        color: rgba(247, 246, 243, 0.72);
      }
      .iv-steps strong {
        color: var(--ink-50);
        font-weight: 600;
      }
      .iv-steps a {
        color: var(--gold-300);
      }
      .iv-note {
        font-size: 13px;
        line-height: 1.5;
        color: rgba(247, 246, 243, 0.5);
        margin: 28px 0 0;
      }
      `}</style>
    </section>
  );
}
