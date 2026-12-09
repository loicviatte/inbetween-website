"use client";

// The dashboard frame. Top bar across the full width (brand above the sidebar),
// sidebar card, scrolling main column, help window.
// Without the top bar (Overview, see SHOW_TOPBAR_ON_OVERVIEW) the sidebar shows the studio's name.

import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { SHOW_TOPBAR_ON_OVERVIEW, STUDIO_BASE } from "@/lib/studio/constants";
import type { PlanState, Studio } from "@/lib/studio/types";
import { HelpWindow } from "./HelpWindow";
import { Sidebar } from "./Sidebar";
import { Topbar, TopbarBrand } from "./Topbar";

const COLLAPSE_KEY = "studio.sidebar.collapsed";

export function Shell({
  studio,
  plan,
  unread,
  children,
}: {
  studio: Studio;
  plan: PlanState;
  unread: number;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  useEffect(() => {
    // Restore the user's choice after hydration (localStorage is client only).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCollapsed(window.localStorage.getItem(COLLAPSE_KEY) === "1");
  }, []);
  const toggle = () =>
    setCollapsed((c) => {
      window.localStorage.setItem(COLLAPSE_KEY, c ? "0" : "1");
      return !c;
    });

  const showTopbar = pathname !== STUDIO_BASE || SHOW_TOPBAR_ON_OVERVIEW;
  const openHelp = () => setHelpOpen(true);

  return (
    <div className={showTopbar ? "s-frame" : "s-frame s-frame--no-top"} data-collapsed={collapsed}>
      {showTopbar ? (
        <>
          <TopbarBrand />
          <Topbar studio={studio} plan={plan} unread={unread} onHelp={openHelp} />
        </>
      ) : null}
      <Sidebar
        plan={plan}
        studio={studio}
        showStudio={!showTopbar}
        collapsed={collapsed}
        onToggle={toggle}
        onHelp={openHelp}
      />
      <main id="studio-main" className="s-main">
        {children}
      </main>
      <HelpWindow open={helpOpen} onClose={() => setHelpOpen(false)} studioName={studio.name} />
    </div>
  );
}
