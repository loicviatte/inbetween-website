"use client";

// Shows the toasts fired by src/lib/studio/actions.ts ("Demo: nothing was sent").

import { Info } from "lucide-react";
import { useEffect, useState } from "react";
import { DEMO_TOAST_EVENT } from "@/lib/studio/actions";

const DURATION_MS = 3200;

export function Toaster() {
  const [toasts, setToasts] = useState<{ id: number; message: string }[]>([]);

  useEffect(() => {
    let n = 0;
    const onToast = (e: Event) => {
      const message = (e as CustomEvent<string>).detail;
      const id = ++n;
      setToasts((t) => [...t.slice(-2), { id, message }]);
      window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), DURATION_MS);
    };
    window.addEventListener(DEMO_TOAST_EVENT, onToast);
    return () => window.removeEventListener(DEMO_TOAST_EVENT, onToast);
  }, []);

  return (
    <div className="s-toasts" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className="s-toast">
          <Info size={16} aria-hidden className="text-[var(--s-gold)]" />
          {t.message}
        </div>
      ))}
    </div>
  );
}
