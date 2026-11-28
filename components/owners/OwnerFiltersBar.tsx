"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ROLE_LABELS } from "@/constants";
import { useOwnerCreatedByUsers } from "@/hooks/useOwners";
import { cn } from "@/lib/utils";
import type { OwnerQueryParams } from "@/types";

export type OwnerFilters = Pick<
  OwnerQueryParams,
  | "fullName"
  | "mobileNumber"
  | "alternateMobile"
  | "email"
  | "whatsapp"
  | "nationality"
  | "emirate"
  | "city"
  | "locality"
  | "country"
  | "passportNumber"
  | "emiratesIdNumber"
  | "createdById"
>;

const textInputClass =
  "h-9 w-40 rounded-lg border border-neutral-200 bg-white px-3 text-xs text-neutral-800 shadow-2xs placeholder:text-neutral-400 focus:border-black focus:outline-none focus:ring-1 focus:ring-black";

export function OwnerFiltersBar({
  filters,
  onChange,
  onReset,
  showCreatedBy = false,
}: {
  filters: OwnerFilters;
  onChange: <K extends keyof OwnerFilters>(
    key: K,
    value: OwnerFilters[K] | undefined,
  ) => void;
  onReset: () => void;
  /** Master users can narrow the list to owners created by one user. */
  showCreatedBy?: boolean;
}) {
  const hasFilters = Object.values(filters).some((v) => v !== undefined && v !== "");

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="flex items-center gap-1.5 text-xs font-medium text-neutral-500">
        <SlidersHorizontal className="h-3.5 w-3.5" /> Filters
      </span>

      {showCreatedBy && (
        <CreatedByFilter
          value={filters.createdById}
          onChange={(createdById) => onChange("createdById", createdById)}
        />
      )}

      <input
        type="text"
        value={filters.fullName ?? ""}
        onChange={(e) => onChange("fullName", e.target.value || undefined)}
        placeholder="Owner Name"
        className={textInputClass}
      />
      <input
        type="text"
        value={filters.mobileNumber ?? ""}
        onChange={(e) => onChange("mobileNumber", e.target.value || undefined)}
        placeholder="Mobile"
        className={textInputClass}
      />
      <input
        type="text"
        value={filters.alternateMobile ?? ""}
        onChange={(e) => onChange("alternateMobile", e.target.value || undefined)}
        placeholder="Alternate Mobile"
        className={textInputClass}
      />
      <input
        type="text"
        value={filters.email ?? ""}
        onChange={(e) => onChange("email", e.target.value || undefined)}
        placeholder="Email"
        className={textInputClass}
      />
      <input
        type="text"
        value={filters.whatsapp ?? ""}
        onChange={(e) => onChange("whatsapp", e.target.value || undefined)}
        placeholder="WhatsApp"
        className={textInputClass}
      />
      <input
        type="text"
        value={filters.nationality ?? ""}
        onChange={(e) => onChange("nationality", e.target.value || undefined)}
        placeholder="Nationality"
        className={textInputClass}
      />
      <input
        type="text"
        value={filters.country ?? ""}
        onChange={(e) => onChange("country", e.target.value || undefined)}
        placeholder="Country"
        className={textInputClass}
      />
      <input
        type="text"
        value={filters.emirate ?? ""}
        onChange={(e) => onChange("emirate", e.target.value || undefined)}
        placeholder="Emirate"
        className={textInputClass}
      />
      <input
        type="text"
        value={filters.city ?? ""}
        onChange={(e) => onChange("city", e.target.value || undefined)}
        placeholder="City"
        className={textInputClass}
      />
      <input
        type="text"
        value={filters.locality ?? ""}
        onChange={(e) => onChange("locality", e.target.value || undefined)}
        placeholder="Locality"
        className={textInputClass}
      />
      <input
        type="text"
        value={filters.passportNumber ?? ""}
        onChange={(e) => onChange("passportNumber", e.target.value || undefined)}
        placeholder="Passport No."
        className={textInputClass}
      />
      <input
        type="text"
        value={filters.emiratesIdNumber ?? ""}
        onChange={(e) => onChange("emiratesIdNumber", e.target.value || undefined)}
        placeholder="Emirates ID"
        className={textInputClass}
      />

      {hasFilters && (
        <Button variant="ghost" size="sm" onClick={onReset}>
          <X className="h-4 w-4" /> Clear
        </Button>
      )}
    </div>
  );
}

function CreatedByFilter({
  value,
  onChange,
}: {
  value?: string;
  onChange: (createdById: string | undefined) => void;
}) {
  const { data: users, isLoading, isError } = useOwnerCreatedByUsers(true);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const selected = users?.find((user) => user.id === value);
  const matches = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const list = users ?? [];
    if (!needle) return list;
    return list.filter((user) => user.fullName.toLowerCase().includes(needle));
  }, [query, users]);

  const label = selected
    ? selected.fullName
    : isLoading
      ? "Loading users…"
      : "Created By";

  return (
    <div ref={rootRef} className="relative z-20">
      <div className="flex h-9 w-52 items-center gap-1 rounded-lg border border-neutral-200 bg-white px-3 text-xs shadow-2xs focus-within:border-black focus-within:ring-1 focus-within:ring-black">
        <button
          type="button"
          onClick={() => {
            setQuery("");
            setOpen((current) => !current);
          }}
          className={cn(
            "min-w-0 flex-1 truncate text-left",
            selected ? "text-neutral-800" : "text-neutral-400",
          )}
          aria-haspopup="listbox"
          aria-expanded={open}
        >
          {label}
        </button>
        {value ? (
          <button
            type="button"
            aria-label="Clear created by filter"
            onClick={() => onChange(undefined)}
            className="rounded p-0.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        ) : (
          <ChevronDown className="h-3.5 w-3.5 shrink-0 text-neutral-400" />
        )}
      </div>

      {open && (
        <div className="absolute left-0 top-[calc(100%+4px)] z-30 w-64 overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-md">
          <div className="border-b border-neutral-100 p-2">
            <input
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search user name"
              className="h-8 w-full rounded-md border border-neutral-200 px-2 text-xs text-neutral-800 placeholder:text-neutral-400 focus:border-black focus:outline-none focus:ring-1 focus:ring-black"
            />
          </div>
          <ul className="max-h-56 overflow-y-auto py-1" role="listbox">
            <li>
              <button
                type="button"
                onClick={() => {
                  onChange(undefined);
                  setOpen(false);
                }}
                className={cn(
                  "flex w-full px-3 py-2 text-left text-xs hover:bg-neutral-50",
                  !value ? "font-medium text-neutral-900" : "text-neutral-600",
                )}
              >
                Any user
              </button>
            </li>
            {matches.map((user) => {
              const active = user.id === value;
              return (
                <li key={user.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange(user.id);
                      setOpen(false);
                    }}
                    className={cn(
                      "flex w-full flex-col px-3 py-2 text-left hover:bg-neutral-50",
                      active && "bg-neutral-50",
                    )}
                    role="option"
                    aria-selected={active}
                  >
                    <span className="truncate text-xs font-medium text-neutral-800">
                      {user.fullName}
                      {user.isActive ? "" : " (inactive)"}
                    </span>
                    <span className="truncate text-[10px] text-neutral-400">
                      {ROLE_LABELS[user.role] ?? user.role}
                    </span>
                  </button>
                </li>
              );
            })}
            {!isLoading && matches.length === 0 && (
              <li className="px-3 py-2 text-xs text-neutral-400">
                {isError ? "Could not load users" : "No users found"}
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
