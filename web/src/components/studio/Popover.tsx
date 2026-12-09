"use client";

// A floating panel anchored under a trigger. Closes on Escape and on a click outside.
// Used by Select, the period picker, sort menus and the account menu.

import { useEffect, useRef, type ReactNode, type RefObject } from "react";

export function Popover({
  open,
  onClose,
  anchorRef,
  align = "start",
  children,
  className,
  label,
  width,
}: {
  open: boolean;
  onClose: () => void;
  anchorRef: RefObject<HTMLElement | null>;
  align?: "start" | "end";
  children: ReactNode;
  className?: string;
  /** When set, the panel is a labelled dialog (account menu). */
  label?: string;
  width?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (ref.current?.contains(t) || anchorRef.current?.contains(t)) return;
      onClose();
    };
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
        anchorRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose, anchorRef]);

  if (!open) return null;
  return (
    <div
      ref={ref}
      className={["s-pop", className].filter(Boolean).join(" ")}
      style={{ top: "calc(100% + 8px)", [align === "end" ? "right" : "left"]: 0, width }}
      role={label ? "dialog" : undefined}
      aria-label={label}
    >
      {children}
    </div>
  );
}
