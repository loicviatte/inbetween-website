"use client";

// Modal window on the native <dialog>: the page behind is inert and blurred,
// focus stays inside, Escape and a click outside close it, focus returns to the trigger.

import { X } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";

export function Modal({
  open,
  onClose,
  title,
  sub,
  children,
  width,
  icon,
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  sub?: ReactNode;
  children: ReactNode;
  width?: number;
  /** Sheet style (DST-Help): icon badge, compact title, header rule, body without padding. */
  icon?: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="s-modal"
      aria-labelledby={titleId}
      style={width ? { width: `min(${width}px, calc(100vw - 48px))` } : undefined}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        // A click on the dialog element itself is a click on the backdrop.
        if (e.target === ref.current) onClose();
      }}
    >
      {open && icon ? (
        <div>
          <div className="flex items-center gap-3 border-b border-white/10 px-6 py-5">
            <span className="s-icon-badge s-icon-badge--lg">{icon}</span>
            <div className="min-w-0 flex-1">
              <h2 id={titleId} className="text-[18px] font-semibold tracking-[-0.01em]">
                {title}
              </h2>
              {sub ? <p className="text-[13px] text-[var(--s-text-3)]">{sub}</p> : null}
            </div>
            <button type="button" className="s-iconbtn" aria-label="Close" onClick={onClose}>
              <X size={18} aria-hidden />
            </button>
          </div>
          {children}
        </div>
      ) : open ? (
        <div className="s-modal-inner">
          <div className="s-modal-head">
            <div className="min-w-0">
              <h2 id={titleId} className="s-page-title" style={{ fontSize: 24 }}>
                {title}
              </h2>
              {sub ? <p className="s-page-sub">{sub}</p> : null}
            </div>
            <button type="button" className="s-iconbtn" aria-label="Close" onClick={onClose}>
              <X size={18} aria-hidden />
            </button>
          </div>
          {children}
        </div>
      ) : null}
    </dialog>
  );
}
