"use client";

// Header actions of the Overview: Filter and Export.

import { Download } from "lucide-react";
import { studioActions } from "@/lib/studio/actions";
import { FilterButton } from "../FilterButton";
import { Button } from "../ui";

export function OverviewActions() {
  return (
    <>
      <FilterButton />
      <Button variant="dark" iconAfter={<Download size={18} aria-hidden />} onClick={() => studioActions.exportReport("overview")}>
        Export
      </Button>
    </>
  );
}
