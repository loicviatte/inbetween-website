"use client";

// "Export" button of a page header. Demo: shows the toast; see studioActions.exportReport.

import { Download } from "lucide-react";
import { studioActions } from "@/lib/studio/actions";
import { Button } from "./ui";

export function ExportButton({ view, label = "Export" }: { view: string; label?: string }) {
  return (
    <Button variant="dark" iconAfter={<Download size={18} aria-hidden />} onClick={() => studioActions.exportReport(view)}>
      {label}
    </Button>
  );
}
