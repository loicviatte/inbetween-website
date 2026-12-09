"use client";

// Generic table: sortable columns, one-line cells with ellipsis, pinned rows
// (e.g. "11 students · private coach" stays last whatever the sort), a limit with
// "Show all N", an empty state. Built to hold 30 coaches or 500 students.
//
// Columns carry render functions, so tables are defined in client components.

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronRight } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";

export type SortDir = "asc" | "desc";
export interface SortState {
  id: string;
  dir: SortDir;
}

export interface Column<T> {
  id: string;
  header: ReactNode;
  /** Shown after the header, outside the sort button (e.g. an info tooltip). */
  headerAside?: ReactNode;
  /** CSS width, e.g. "28%" or "120px". */
  width?: string;
  align?: "left" | "right";
  /** Secondary column (coach, dates): grey text. */
  muted?: boolean;
  /** Present = sortable. Nulls always go last. */
  sortValue?: (row: T) => number | string | null;
  cell: (row: T) => ReactNode;
}

export function DataTable<T>({
  caption,
  columns,
  rows,
  rowKey,
  sort: controlledSort,
  onSortChange,
  defaultSort,
  pinBottom,
  fullRow,
  limit,
  empty,
  footer,
  muted,
  rowHref,
  rowLinkLabel,
}: {
  /** Accessible caption (visually hidden). */
  caption: string;
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  sort?: SortState | null;
  onSortChange?: (s: SortState) => void;
  defaultSort?: SortState;
  /** Rows kept at the bottom, unsorted. */
  pinBottom?: (row: T) => boolean;
  /** Return content to render the row as one cell spanning the table. */
  fullRow?: (row: T) => ReactNode | null;
  /** Show this many sortable rows, then "Show all". */
  limit?: number;
  empty?: ReactNode;
  footer?: (info: { shown: number; total: number; showAll: () => void; expanded: boolean }) => ReactNode;
  muted?: (row: T) => boolean;
  /** Detail page of a row: adds the chevron and makes the whole row clickable. Null: no link. */
  rowHref?: (row: T) => string | null;
  /** Accessible name of the chevron link, e.g. "Open Hannah Whitfield". */
  rowLinkLabel?: (row: T) => string;
}) {
  const router = useRouter();
  const span = columns.length + (rowHref ? 1 : 0);
  const [innerSort, setInnerSort] = useState<SortState | null>(defaultSort ?? null);
  const sort = controlledSort !== undefined ? controlledSort : innerSort;
  const setSort = (s: SortState) => (onSortChange ? onSortChange(s) : setInnerSort(s));
  const [expanded, setExpanded] = useState(false);

  const { body, pinned } = useMemo(() => {
    const pinned = pinBottom ? rows.filter(pinBottom) : [];
    let body = pinBottom ? rows.filter((r) => !pinBottom(r)) : [...rows];
    const col = sort ? columns.find((c) => c.id === sort.id) : undefined;
    if (sort && col?.sortValue) {
      const get = col.sortValue;
      const mul = sort.dir === "asc" ? 1 : -1;
      body = [...body].sort((a, b) => {
        const va = get(a);
        const vb = get(b);
        if (va === null && vb === null) return 0;
        if (va === null) return 1;
        if (vb === null) return -1;
        if (typeof va === "number" && typeof vb === "number") return (va - vb) * mul;
        return String(va).localeCompare(String(vb)) * mul;
      });
    }
    return { body, pinned };
  }, [rows, columns, sort, pinBottom]);

  const visible = limit && !expanded ? body.slice(0, limit) : body;
  const all = [...visible, ...pinned];

  const toggle = (c: Column<T>) => {
    if (sort?.id === c.id) setSort({ id: c.id, dir: sort.dir === "asc" ? "desc" : "asc" });
    else setSort({ id: c.id, dir: typeof c.sortValue?.(rows[0]) === "string" ? "asc" : "desc" });
  };

  return (
    <div className="min-w-0">
      <div className="s-table-wrap">
        <table className="s-table">
          <caption className="s-sr-only">{caption}</caption>
          <colgroup>
            {columns.map((c) => (
              <col key={c.id} style={c.width ? { width: c.width } : undefined} />
            ))}
            {rowHref ? <col style={{ width: 36 }} /> : null}
          </colgroup>
          <thead>
            <tr>
              {columns.map((c) => {
                const active = sort?.id === c.id;
                return (
                  <th
                    key={c.id}
                    scope="col"
                    data-align={c.align}
                    aria-sort={active ? (sort!.dir === "asc" ? "ascending" : "descending") : undefined}
                  >
                    <span className="inline-flex items-center gap-1.5">
                    {c.sortValue ? (
                      <button type="button" className="s-sort" onClick={() => toggle(c)}>
                        {c.header}
                        {active ? (
                          sort!.dir === "asc" ? (
                            <ArrowUp size={13} aria-hidden />
                          ) : (
                            <ArrowDown size={13} aria-hidden />
                          )
                        ) : (
                          <ArrowUpDown size={13} aria-hidden className="s-sort-idle" />
                        )}
                      </button>
                    ) : (
                      c.header
                    )}
                    {c.headerAside}
                    </span>
                  </th>
                );
              })}
              {rowHref ? (
                <th scope="col" style={{ width: 36 }}>
                  <span className="s-sr-only">Open</span>
                </th>
              ) : null}
            </tr>
          </thead>
          <tbody>
            {all.length === 0 ? (
              <tr>
                <td colSpan={span}>{empty}</td>
              </tr>
            ) : (
              all.map((row) => {
                const full = fullRow?.(row);
                const href = rowHref?.(row) ?? null;
                return (
                  <tr
                    key={rowKey(row)}
                    data-muted={muted?.(row) || undefined}
                    data-href={href ?? undefined}
                    onClick={
                      href
                        ? (e) => {
                            // Let real links and buttons inside the row do their own thing.
                            if ((e.target as HTMLElement).closest("a, button, input")) return;
                            router.push(href);
                          }
                        : undefined
                    }
                  >
                    {full ? (
                      <td colSpan={span}>{full}</td>
                    ) : (
                      <>
                        {columns.map((c) => (
                          <td key={c.id} data-align={c.align} data-muted={c.muted || undefined}>
                            {c.cell(row)}
                          </td>
                        ))}
                        {rowHref ? (
                          <td className="s-td-chevron">
                            {href ? (
                              <Link href={href} className="s-row-link" aria-label={rowLinkLabel?.(row) ?? "Open"}>
                                <ChevronRight size={18} aria-hidden />
                              </Link>
                            ) : null}
                          </td>
                        ) : null}
                      </>
                    )}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      {footer
        ? footer({ shown: visible.length, total: body.length, showAll: () => setExpanded(true), expanded })
        : null}
    </div>
  );
}
