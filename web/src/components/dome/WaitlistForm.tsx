"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { waitlistForm as t } from "@/content/home";
import { useShell } from "./DomeShell";

/**
 * Waitlist sign-up. Same contract as before: POST /api/waitlist with
 * { email, role, ref, source }, where role is the one picked at the top of the
 * page, ref comes from ?ref= (8 chars A-Z0-9) and source from ?src=.
 * On success, goes to /waitlist/{code}; on error, shows the API's message.
 */
export function WaitlistForm({ id }: { id: string }) {
  const { role } = useShell();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const email = String(new FormData(e.currentTarget).get("email") ?? "");
    // Read the URL at submit time: keeps the page static (no useSearchParams).
    const params = new URLSearchParams(window.location.search);
    const rawRef = params.get("ref") ?? "";
    const ref = /^[A-Z0-9]{8}$/.test(rawRef) ? rawRef : null;
    const rawSrc = (params.get("src") ?? "").toLowerCase();
    const source = /^[a-z0-9_]{1,40}$/.test(rawSrc) ? rawSrc : null;

    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, role, ref, source }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string; code?: string };
      if (!res.ok || !data.code) {
        setError(data.error ?? t.genericError);
        setBusy(false);
        return;
      }
      router.push(`/waitlist/${data.code}`);
    } catch {
      setError(t.networkError);
      setBusy(false);
    }
  }

  const msgId = `${id}-msg`;
  return (
    <div className="wb-formbox">
      <form className="wb-form" onSubmit={submit}>
        <label htmlFor={id} className="sr">
          {t.emailLabel}
        </label>
        <input
          id={id}
          type="email"
          name="email"
          required
          autoComplete="email"
          placeholder={t.placeholder}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? msgId : undefined}
        />
        <button type="submit" className="wb-gold" disabled={busy} aria-busy={busy || undefined}>
          {t.submit}
        </button>
      </form>
      <p id={msgId} className="wb-form-msg" role="alert">
        {error}
      </p>
    </div>
  );
}
