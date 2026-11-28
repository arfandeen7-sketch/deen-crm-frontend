"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, Search } from "lucide-react";
import { cn } from "@/lib/utils";

export interface MultiSelectOption {
  value: string;
  label: string;
}

type DropdownPos = {
  top?: number;
  bottom?: number;
  left: number;
  width: number;
  maxHeight: number;
  flip: boolean;
};

function computeDropdownPos(trigger: DOMRect): DropdownPos {
  const gap = 4;
  const maxH = 280;
  const spaceBelow = window.innerHeight - trigger.bottom - 8;
  const spaceAbove = trigger.top - 8;
  const flip = spaceBelow < Math.min(maxH, 160) && spaceAbove > spaceBelow;
  if (flip) {
    return {
      bottom: window.innerHeight - trigger.top + gap,
      left: trigger.left,
      width: Math.max(trigger.width, 180),
      maxHeight: Math.min(maxH, spaceAbove),
      flip: true,
    };
  }
  return {
    top: trigger.bottom + gap,
    left: trigger.left,
    width: Math.max(trigger.width, 180),
    maxHeight: Math.min(maxH, spaceBelow),
    flip: false,
  };
}

export function MultiSelect({
  values,
  options,
  onChange,
  placeholder = "All",
  disabled,
  className,
}: {
  values: string[];
  options: MultiSelectOption[];
  onChange: (values: string[]) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [pos, setPos] = useState<DropdownPos | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const close = () => {
    setOpen(false);
    setQuery("");
  };

  const updatePos = () => {
    if (!containerRef.current) return;
    setPos(computeDropdownPos(containerRef.current.getBoundingClientRect()));
  };

  useLayoutEffect(() => {
    if (!open) return;
    updatePos();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    window.addEventListener("scroll", updatePos, true);
    window.addEventListener("resize", updatePos);
    return () => {
      window.removeEventListener("scroll", updatePos, true);
      window.removeEventListener("resize", updatePos);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const id = requestAnimationFrame(() => searchRef.current?.focus());
    return () => cancelAnimationFrame(id);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function onPointer(event: MouseEvent) {
      const target = event.target as Node;
      if (
        containerRef.current &&
        !containerRef.current.contains(target) &&
        dropdownRef.current &&
        !dropdownRef.current.contains(target)
      ) {
        close();
      }
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") close();
    }
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const selected = new Set(values);
  const search = query.trim().toLowerCase();
  const visible = search
    ? options.filter((option) => option.label.toLowerCase().includes(search))
    : options;

  const labelByValue = new Map(options.map((option) => [option.value, option.label]));
  const summary =
    values.length === 0
      ? placeholder
      : values.length <= 2
        ? values.map((value) => labelByValue.get(value) ?? value).join(", ")
        : `${values.length} selected`;

  function toggle(value: string) {
    if (selected.has(value)) onChange(values.filter((item) => item !== value));
    else onChange([...values, value]);
  }

  return (
    <div ref={containerRef} className={cn("relative w-full", className)}>
      <button
        type="button"
        disabled={disabled}
        aria-expanded={open}
        onClick={() => (open ? close() : setOpen(true))}
        className="flex h-10 w-full cursor-pointer items-center justify-between rounded-lg border border-neutral-200 bg-white px-3.5 py-2 text-left text-sm text-neutral-900 shadow-2xs transition-all duration-150 hover:bg-neutral-50 focus:border-black focus:outline-none focus:ring-1 focus:ring-black disabled:cursor-not-allowed disabled:bg-neutral-50 disabled:text-neutral-400"
      >
        <span className={cn("truncate pr-2", values.length === 0 && "text-neutral-500")}>{summary}</span>
        <ChevronDown className={cn("h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200", open && "rotate-180")} />
      </button>

      {open && !disabled && pos &&
        createPortal(
          <div
            ref={dropdownRef}
            style={{
              position: "fixed",
              top: pos.top,
              bottom: pos.bottom,
              left: pos.left,
              width: pos.width,
              maxHeight: pos.maxHeight,
              zIndex: 9999,
            }}
            className="flex flex-col overflow-hidden rounded-xl border border-slate-100 bg-white shadow-lg shadow-black/5"
          >
            <div className="shrink-0 border-b border-slate-100 p-1.5">
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  ref={searchRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") e.preventDefault();
                    e.stopPropagation();
                  }}
                  placeholder="Search…"
                  aria-label="Search options"
                  className="w-full rounded-lg border border-neutral-200 bg-white py-1.5 pl-8 pr-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-black focus:outline-none focus:ring-1 focus:ring-black"
                />
              </div>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto p-1">
              {visible.length === 0 ? (
                <div className="px-3 py-2 text-center text-xs text-slate-400">No results found</div>
              ) : (
                visible.map((option) => {
                  const isSelected = selected.has(option.value);
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => toggle(option.value)}
                      className={cn(
                        "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-slate-700 transition-colors duration-100 hover:bg-slate-100",
                        isSelected && "bg-slate-100/80 font-medium text-foreground",
                      )}
                    >
                      <span
                        className={cn(
                          "flex h-4 w-4 shrink-0 items-center justify-center rounded border",
                          isSelected ? "border-black bg-black text-white" : "border-neutral-300 bg-white",
                        )}
                      >
                        {isSelected && <Check className="h-3 w-3" />}
                      </span>
                      <span className="truncate">{option.label}</span>
                    </button>
                  );
                })
              )}
            </div>
            {values.length > 0 && (
              <div className="shrink-0 border-t border-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => onChange([])}
                  className="w-full rounded-lg px-3 py-1.5 text-left text-xs font-medium text-neutral-500 hover:bg-slate-100"
                >
                  Clear selection
                </button>
              </div>
            )}
          </div>,
          document.body,
        )}
    </div>
  );
}
