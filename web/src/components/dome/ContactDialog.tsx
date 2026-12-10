"use client";

import { useEffect, useRef, useState } from "react";
import { contact as t } from "@/content/home";

type Status = "idle" | "loading" | "success" | "error";

/**
 * Contact window. A native modal <dialog> (showModal): focus stays inside, Esc
 * closes it and the page behind is inert. Posts { name, email, message } to
 * /api/contact, same contract as before.
 */
export function ContactDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) {
      setStatus("idle");
      setError("");
      el.showModal();
    } else if (!open && el.open) {
      el.close();
    }
  }, [open]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.addEventListener("close", onClose);
    return () => el.removeEventListener("close", onClose);
  }, [onClose]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "loading") return;
    const form = e.currentTarget;
    const data = new FormData(form);
    setStatus("loading");
    setError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: String(data.get("name") ?? ""),
          email: String(data.get("email") ?? ""),
          message: String(data.get("message") ?? ""),
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setStatus("error");
        setError(json.error ?? t.genericError);
        return;
      }
      form.reset();
      setStatus("success");
    } catch {
      setStatus("error");
      setError(t.networkError);
    }
  }

  return (
    <dialog
      ref={ref}
      className="ct-dialog"
      aria-labelledby="ctTitle"
      // A click on the backdrop lands on the <dialog> itself.
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="wb-card ct-card">
        <div className="ct-head">
          <div>
            <h2 id="ctTitle" className="ct-title">
              {status === "success" ? t.sentTitle : t.title}
            </h2>
            <p className="ct-sub">{status === "success" ? t.sentSub : t.sub}</p>
          </div>
          <button type="button" className="ct-close" onClick={onClose} aria-label={t.close}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
              <path d="M1 1l12 12M13 1L1 13" />
            </svg>
          </button>
        </div>

        {status === "success" ? (
          <div className="ct-done" role="status">
            <span className="ct-done-ico" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 11l5 5 9-9" />
              </svg>
            </span>
            <button type="button" className="wb-gold ct-send" style={{ width: "100%" }} onClick={onClose}>
              {t.close}
            </button>
          </div>
        ) : (
          <form className="ct-form" onSubmit={submit}>
            <label className="ct-field">
              {t.name}
              <input type="text" name="name" required autoComplete="name" autoFocus disabled={status === "loading"} />
            </label>
            <label className="ct-field">
              {t.email}
              <input type="email" name="email" required autoComplete="email" disabled={status === "loading"} />
            </label>
            <label className="ct-field">
              {t.message}
              <textarea name="message" required rows={5} placeholder={t.messagePlaceholder} disabled={status === "loading"} />
            </label>
            {status === "error" && (
              <p className="ct-err" role="alert">
                {error}
              </p>
            )}
            <button type="submit" className="wb-gold ct-send" disabled={status === "loading"}>
              {status === "loading" ? t.sending : t.send}
            </button>
          </form>
        )}

        <span className="ct-alt">
          {t.orWrite} <a href={`mailto:${t.address}`}>{t.address}</a>
        </span>
      </div>
    </dialog>
  );
}
