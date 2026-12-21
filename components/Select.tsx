"use client";

import { useEffect, useId, useRef, useState } from "react";

export type SelectOption = { value: string; label: string; hint?: string };

type Props = {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  ariaLabel?: string;
  compact?: boolean;
};

// A styled dropdown that replaces the browser's native <select>.
// A visually hidden native <select> stays in the form so `required` validation still works.
export function Select({ id, value, onChange, options, placeholder = "Choose…", required, disabled, ariaLabel, compact }: Props) {
  const autoId = useId();
  const triggerId = id || `sel-${autoId}`;
  const listId = `${triggerId}-list`;
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [up, setUp] = useState(false);
  const [invalid, setInvalid] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const typed = useRef({ text: "", at: 0 });

  const selected = options.find((o) => o.value === value);
  const showPlaceholder = !selected || (selected.value === "" && !!required);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => { if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  useEffect(() => {
    if (!open || !list.current) return;
    const el = list.current.children[active] as HTMLElement | undefined;
    el?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  function openList() {
    if (disabled) return;
    const r = trigger.current?.getBoundingClientRect();
    if (r) setUp(window.innerHeight - r.bottom < 280 && r.top > window.innerHeight - r.bottom);
    const i = options.findIndex((o) => o.value === value);
    setActive(i >= 0 ? i : 0);
    setOpen(true);
  }

  function choose(i: number) {
    const o = options[i];
    if (!o) return;
    onChange(o.value);
    setInvalid(false);
    setOpen(false);
    trigger.current?.focus();
  }

  function onKey(e: React.KeyboardEvent) {
    if (disabled) return;
    if (!open && ["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) { e.preventDefault(); openList(); return; }
    if (!open) return;
    if (e.key === "Escape") { e.preventDefault(); setOpen(false); }
    else if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(options.length - 1, a + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
    else if (e.key === "Home") { e.preventDefault(); setActive(0); }
    else if (e.key === "End") { e.preventDefault(); setActive(options.length - 1); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(active); }
    else if (e.key === "Tab") setOpen(false);
    else if (e.key.length === 1) {
      const now = Date.now();
      typed.current = { text: (now - typed.current.at < 700 ? typed.current.text : "") + e.key.toLowerCase(), at: now };
      const i = options.findIndex((o) => o.label.toLowerCase().startsWith(typed.current.text));
      if (i >= 0) setActive(i);
    }
  }

  return (
    <div ref={wrap} className={`sel${open ? " open" : ""}${disabled ? " disabled" : ""}${invalid ? " invalid" : ""}${compact ? " compact" : ""}`}>
      <button
        ref={trigger}
        id={triggerId}
        type="button"
        className="sel-trigger"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={ariaLabel}
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
        aria-invalid={invalid || undefined}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={onKey}
      >
        <span className={`sel-value${showPlaceholder ? " placeholder" : ""}`}>
          {showPlaceholder ? placeholder : selected!.label}
        </span>
        <svg className="sel-chevron" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M4 6.25 8 10.25 12 6.25" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open && (
        <ul ref={list} id={listId} role="listbox" className={`sel-list${up ? " up" : ""}`} tabIndex={-1}>
          {options.map((o, i) => (
            <li
              key={`${o.value}-${i}`}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={o.value === value}
              className={`sel-opt${i === active ? " active" : ""}${o.value === value ? " chosen" : ""}`}
              onMouseEnter={() => setActive(i)}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => choose(i)}
            >
              <span className="sel-opt-text">
                <span>{o.label}</span>
                {o.hint && <span className="sel-hint">{o.hint}</span>}
              </span>
              {o.value === value && (
                <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className="sel-check">
                  <path d="M3.5 8.5 6.5 11.5 12.5 4.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </li>
          ))}
        </ul>
      )}

      <select
        className="sel-native"
        tabIndex={-1}
        aria-hidden="true"
        required={required}
        disabled={disabled}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onInvalid={() => { setInvalid(true); trigger.current?.focus(); }}
      >
        {required && <option value="" />}
        {options.filter((o) => !(required && o.value === "")).map((o, i) => <option key={`${o.value}-${i}`} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}

export const opts = (items: readonly (string | number)[]): SelectOption[] => items.map((v) => ({ value: String(v), label: String(v) }));

// Multi-choice dropdown: a button that opens a scrollable checklist. Uses the same styles as Select.
export function MultiSelect({ id, value, onChange, options, placeholder = "Choose any…", ariaLabel }: {
  id?: string; value: string[]; onChange: (v: string[]) => void; options: readonly string[]; placeholder?: string; ariaLabel?: string;
}) {
  const autoId = useId();
  const triggerId = id || `msel-${autoId}`;
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => { if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);
  const toggle = (o: string) => onChange(value.includes(o) ? value.filter((x) => x !== o) : [...value, o]);
  const shown = options.filter((o) => value.includes(o));
  const label = shown.length === 0 ? placeholder : shown.length <= 2 ? shown.join(", ") : `${shown.slice(0, 2).join(", ")} +${shown.length - 2}`;
  return (
    <div ref={wrap} className={`sel${open ? " open" : ""}`} onKeyDown={(e) => { if (e.key === "Escape") setOpen(false); }}>
      <button id={triggerId} type="button" className="sel-trigger" aria-haspopup="listbox" aria-expanded={open} aria-label={ariaLabel} onClick={() => setOpen(!open)}>
        <span className={`sel-value${shown.length ? "" : " placeholder"}`}>{label}</span>
        <svg className="sel-chevron" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M4 6.25 8 10.25 12 6.25" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open && (
        <ul role="listbox" aria-multiselectable="true" className="sel-list">
          {options.map((o) => (
            <li key={o} role="option" aria-selected={value.includes(o)} className={`sel-opt${value.includes(o) ? " chosen" : ""}`}>
              <label className="msel-row"><input type="checkbox" checked={value.includes(o)} onChange={() => toggle(o)} /> {o}</label>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
