"use client";

// Interactive controls: tabs, segmented filter, chips, switch, check pill,
// fields, search, info tooltip, select menu. Local state only.

import { Check, ChevronDown, Info, Search } from "lucide-react";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { Popover } from "./Popover";

function cx(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(" ");
}

// ---------------------------------------------------------------- info tooltip

/** Keeps a shown tooltip inside the scrolling column (or dialog): shifts it sideways, flips it below near the top. */
function placeBubble(tip: HTMLElement) {
  const bubble = tip.querySelector<HTMLElement>(".s-tip-bubble");
  if (!bubble) return;
  bubble.style.setProperty("--tip-shift", "0px");
  bubble.removeAttribute("data-below");
  const box = (tip.closest("dialog, .s-pop, .s-main") ?? document.documentElement).getBoundingClientRect();
  const r = bubble.getBoundingClientRect();
  if (r.width === 0) return;
  const pad = 12;
  const left = Math.max(box.left, 0) + pad;
  const right = Math.min(box.right, window.innerWidth) - pad;
  let shift = 0;
  if (r.right > right) shift = right - r.right;
  if (r.left + shift < left) shift = left - r.left;
  bubble.style.setProperty("--tip-shift", `${Math.round(shift)}px`);
  if (r.top < Math.max(box.top, 0) + pad) bubble.setAttribute("data-below", "");
}

const tipHandlers = {
  onPointerEnter: (e: { currentTarget: HTMLElement }) => placeBubble(e.currentTarget),
  onFocus: (e: { currentTarget: HTMLElement }) => placeBubble(e.currentTarget),
};

export function InfoTip({ children, label = "More info" }: { children: ReactNode; label?: string }) {
  const id = useId();
  return (
    <span className="s-tip" {...tipHandlers}>
      <button type="button" className="s-tip-trigger" aria-label={label} aria-describedby={id}>
        <Info size={14} aria-hidden />
      </button>
      <span role="tooltip" id={id} className="s-tip-bubble">
        {children}
      </span>
    </span>
  );
}

/** A round icon button that shows a tooltip on hover and focus (e.g. "How recording works"). */
export function TipButton({
  label,
  icon,
  children,
  className = "s-iconbtn",
}: {
  label: string;
  icon: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  const id = useId();
  return (
    <span className="s-tip" {...tipHandlers}>
      <button type="button" className={className} aria-label={label} aria-describedby={id}>
        {icon}
      </button>
      <span role="tooltip" id={id} className="s-tip-bubble">
        {children}
      </span>
    </span>
  );
}

// ---------------------------------------------------------------- segmented / tabs

export interface SegOption<V extends string> {
  value: V;
  label: ReactNode;
  count?: number;
}

function useRovingKeys<V extends string>(options: SegOption<V>[], value: V, onChange: (v: V) => void) {
  return (e: KeyboardEvent) => {
    const i = options.findIndex((o) => o.value === value);
    let next = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (i + 1) % options.length;
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (i - 1 + options.length) % options.length;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = options.length - 1;
    if (next < 0) return;
    e.preventDefault();
    onChange(options[next].value);
    const group = e.currentTarget as HTMLElement;
    requestAnimationFrame(() => {
      (group.querySelector(`[data-value="${options[next].value}"]`) as HTMLElement | null)?.focus();
    });
  };
}

/** A single choice filter (radio group), e.g. All / Ready / On track / Behind. */
export function Segmented<V extends string>({
  options,
  value,
  onChange,
  label,
  className,
}: {
  options: SegOption<V>[];
  value: V;
  onChange: (v: V) => void;
  label: string;
  className?: string;
}) {
  const onKeyDown = useRovingKeys(options, value, onChange);
  return (
    <div role="radiogroup" aria-label={label} className={cx("s-seg", className)} onKeyDown={onKeyDown}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            data-value={o.value}
            className="s-seg-btn"
            onClick={() => onChange(o.value)}
          >
            {o.label}
            {o.count !== undefined ? <span className="s-chip-count ml-1.5">{o.count}</span> : null}
          </button>
        );
      })}
    </div>
  );
}

/** Tabs. The panel is rendered by the caller with getPanelProps(value). */
export function Tabs<V extends string>({
  options,
  value,
  onChange,
  label,
  size,
  idBase,
}: {
  options: SegOption<V>[];
  value: V;
  onChange: (v: V) => void;
  label: string;
  size?: "lg";
  idBase: string;
}) {
  const onKeyDown = useRovingKeys(options, value, onChange);
  return (
    <div role="tablist" aria-label={label} className={cx("s-seg", size === "lg" && "s-tabs--lg")} onKeyDown={onKeyDown}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="tab"
            id={`${idBase}-tab-${o.value}`}
            aria-controls={`${idBase}-panel-${o.value}`}
            aria-selected={on}
            tabIndex={on ? 0 : -1}
            data-value={o.value}
            className="s-seg-btn"
            onClick={() => onChange(o.value)}
          >
            {o.label}
            {o.count !== undefined ? <span className="s-chip-count ml-1.5">{o.count}</span> : null}
          </button>
        );
      })}
    </div>
  );
}

export function tabPanelProps(idBase: string, value: string) {
  return {
    role: "tabpanel" as const,
    id: `${idBase}-panel-${value}`,
    "aria-labelledby": `${idBase}-tab-${value}`,
    tabIndex: 0,
  };
}

// ---------------------------------------------------------------- chips

export function Chip({
  pressed,
  onClick,
  children,
  count,
  icon,
}: {
  pressed: boolean;
  onClick: () => void;
  children: ReactNode;
  count?: number;
  icon?: ReactNode;
}) {
  return (
    <button type="button" className="s-chip" aria-pressed={pressed} onClick={onClick}>
      {icon}
      <span>{children}</span>
      {count !== undefined ? <span className="s-chip-count">{count}</span> : null}
    </button>
  );
}

// ---------------------------------------------------------------- switch & check pill

export function Switch({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  /** Accessible name; the visible label sits next to it. */
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      className="s-switch"
      onClick={() => onChange(!checked)}
    >
      <span className="s-switch-knob" aria-hidden />
    </button>
  );
}

export function CheckPill({
  checked,
  onChange,
  children,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  children: ReactNode;
}) {
  return (
    <button type="button" role="checkbox" aria-checked={checked} className="s-check" onClick={() => onChange(!checked)}>
      {checked ? <Check size={14} strokeWidth={2.6} aria-hidden /> : null}
      {children}
    </button>
  );
}

// ---------------------------------------------------------------- fields

export function TextField({
  label,
  hint,
  error,
  multiline,
  className,
  ...rest
}: {
  label: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  multiline?: boolean;
  className?: string;
} & Omit<ComponentProps<"input">, "className"> &
  Omit<ComponentProps<"textarea">, "className">) {
  const id = useId();
  const describedBy = [hint ? `${id}-hint` : null, error ? `${id}-err` : null].filter(Boolean).join(" ") || undefined;
  const common = {
    id,
    className: "s-input",
    "aria-invalid": error ? true : undefined,
    "aria-describedby": describedBy,
  };
  return (
    <div className={cx("s-field", className)}>
      <label className="s-label" htmlFor={id}>
        {label}
      </label>
      {multiline ? (
        <textarea {...common} {...(rest as ComponentProps<"textarea">)} />
      ) : (
        <input {...common} {...(rest as ComponentProps<"input">)} />
      )}
      {hint ? (
        <span id={`${id}-hint`} className="s-field-hint">
          {hint}
        </span>
      ) : null}
      {error ? (
        <span id={`${id}-err`} className="s-field-error">
          {error}
        </span>
      ) : null}
    </div>
  );
}

export function SearchField({
  label,
  shortcut,
  pill,
  className,
  inputRef,
  ...rest
}: {
  label: string;
  shortcut?: string;
  pill?: boolean;
  className?: string;
  inputRef?: React.Ref<HTMLInputElement>;
} & Omit<ComponentProps<"input">, "className" | "type">) {
  return (
    <div className={cx("s-input-wrap", pill && "s-input-wrap--pill", className)}>
      <Search size={16} aria-hidden />
      <input ref={inputRef} type="search" aria-label={label} className="s-input" {...rest} style={shortcut ? { paddingRight: 52 } : undefined} />
      {shortcut ? <kbd className="s-kbd">{shortcut}</kbd> : null}
    </div>
  );
}

// ---------------------------------------------------------------- select (custom listbox)

export interface SelectOption<V extends string> {
  value: V;
  label: string;
}

export function Select<V extends string>({
  options,
  value,
  onChange,
  label,
  hideLabel,
  variant = "field",
  icon,
  align = "start",
}: {
  options: SelectOption<V>[];
  value: V;
  onChange: (v: V) => void;
  label: string;
  hideLabel?: boolean;
  /** field: looks like an input. pill: a dark round button (top bar, "Sort by"). */
  variant?: "field" | "pill";
  icon?: ReactNode;
  align?: "start" | "end";
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const btnRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const current = options.find((o) => o.value === value);

  useEffect(() => {
    if (open) requestAnimationFrame(() => listRef.current?.focus());
  }, [open]);

  const openList = () => {
    setActive(Math.max(0, options.findIndex((o) => o.value === value)));
    setOpen(true);
  };

  const close = useCallback(() => {
    setOpen(false);
    btnRef.current?.focus();
  }, []);

  const onListKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown") setActive((a) => Math.min(options.length - 1, a + 1));
    else if (e.key === "ArrowUp") setActive((a) => Math.max(0, a - 1));
    else if (e.key === "Home") setActive(0);
    else if (e.key === "End") setActive(options.length - 1);
    else if (e.key === "Enter" || e.key === " ") {
      onChange(options[active].value);
      close();
    } else if (e.key === "Tab") setOpen(false);
    else return;
    e.preventDefault();
  };

  return (
    <div className={cx("s-field", variant === "pill" && "inline-flex")}>
      <span id={`${id}-label`} className={hideLabel || variant === "pill" ? "s-sr-only" : "s-label"}>
        {label}
      </span>
      <div className="relative">
        <button
          ref={btnRef}
          type="button"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-labelledby={`${id}-label ${id}-value`}
          className={
            variant === "pill"
              ? "s-btn s-btn--dark"
              : "s-input flex items-center justify-between gap-2 text-left"
          }
          onClick={() => (open ? setOpen(false) : openList())}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              openList();
            }
          }}
        >
          {icon}
          <span id={`${id}-value`} className="s-truncate">
            {current?.label}
          </span>
          <ChevronDown size={16} aria-hidden className="flex-none opacity-70" />
        </button>
        <Popover open={open} onClose={() => setOpen(false)} anchorRef={btnRef} align={align}>
          <ul
            ref={listRef}
            role="listbox"
            tabIndex={-1}
            aria-labelledby={`${id}-label`}
            aria-activedescendant={`${id}-opt-${active}`}
            className="m-0 list-none p-0 outline-none"
            onKeyDown={onListKey}
          >
            {options.map((o, i) => (
              <li
                key={o.value}
                id={`${id}-opt-${i}`}
                role="option"
                aria-selected={o.value === value}
                data-active={i === active}
                className="s-pop-item cursor-pointer"
                onMouseEnter={() => setActive(i)}
                onClick={() => {
                  onChange(o.value);
                  close();
                }}
              >
                <span className="flex-1">{o.label}</span>
                {o.value === value ? <Check size={15} aria-hidden /> : null}
              </li>
            ))}
          </ul>
        </Popover>
      </div>
    </div>
  );
}
