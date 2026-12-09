"use client";

// Round "Filter" button in a page header. Style filter, local only for now
// (the demo numbers do not change).

import { ListFilter } from "lucide-react";
import { useRef, useState } from "react";
import { Segmented } from "./controls";
import { Popover } from "./Popover";

type StyleFilter = "all" | "latin" | "ballroom";

export function FilterButton() {
  const [open, setOpen] = useState(false);
  const [style, setStyle] = useState<StyleFilter>("all");
  const ref = useRef<HTMLButtonElement>(null);
  return (
    <div className="relative">
      <button
        ref={ref}
        type="button"
        className="s-btn s-btn--dark"
        style={{ paddingInline: 13 }}
        aria-label="Filter"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <ListFilter size={18} aria-hidden />
      </button>
      <Popover open={open} onClose={() => setOpen(false)} anchorRef={ref} align="end" label="Filter" width={300}>
        <div className="flex flex-col gap-3 p-2">
          <p className="s-caps">Style</p>
          <Segmented
            label="Style"
            value={style}
            onChange={setStyle}
            options={[
              { value: "all", label: "All" },
              { value: "latin", label: "Latin" },
              { value: "ballroom", label: "Ballroom" },
            ]}
          />
        </div>
      </Popover>
    </div>
  );
}
