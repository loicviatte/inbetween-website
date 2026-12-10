"use client";

import { createContext, useCallback, useContext, useState } from "react";
import { nav, type Role } from "@/content/home";
import { ContactDialog } from "./ContactDialog";

type Shell = {
  role: Role;
  setRole: (r: Role) => void;
  openContact: () => void;
};

const ShellContext = createContext<Shell | null>(null);

export function useShell(): Shell {
  const ctx = useContext(ShellContext);
  if (!ctx) throw new Error("useShell must be used inside <DomeShell>");
  return ctx;
}

/**
 * Page wrapper for the Dome marketing pages (.wb).
 * Holds the role picked in the hero (data-role switches the dancer/coach copy in
 * CSS, so the rest of the page stays server-rendered) and the contact dialog,
 * which the nav and the footer both open.
 */
export function DomeShell({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  const [role, setRole] = useState<Role>("dancer");
  const [contactOpen, setContactOpen] = useState(false);
  const openContact = useCallback(() => setContactOpen(true), []);
  const closeContact = useCallback(() => setContactOpen(false), []);

  return (
    <ShellContext.Provider value={{ role, setRole, openContact }}>
      <div className={`wb ${className ?? ""}`} data-role={role}>
        <Grain />
        {children}
        <ContactDialog open={contactOpen} onClose={closeContact} />
      </div>
    </ShellContext.Provider>
  );
}

// Film grain over the page. Sticky 0-height wrapper + absolute SVG, like the
// mockup: a position: fixed layer would not blend (soft-light) in Chrome.
function Grain() {
  return (
    <div className="wb-grainw" aria-hidden="true">
    <svg className="wb-grain" focusable="false">
      <filter id="wbGrain">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#wbGrain)" />
    </svg>
    </div>
  );
}

export function ContactButton({ className }: { className?: string }) {
  const { openContact } = useShell();
  return (
    <button type="button" className={`linkbtn ${className ?? ""}`} onClick={openContact} aria-haspopup="dialog">
      {nav.contact}
    </button>
  );
}
