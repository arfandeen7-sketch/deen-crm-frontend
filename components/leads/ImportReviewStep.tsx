"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { ArrowLeft, UploadCloud } from "lucide-react";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Input";
import { MultiSelect } from "@/components/ui/MultiSelect";
import { Pagination } from "@/components/ui/Pagination";
import { SearchInput } from "@/components/ui/SearchInput";
import { DEFAULT_PAGE_SIZE } from "@/constants";
import { useAssignableUsers } from "@/hooks/useUsers";
import { cn } from "@/lib/utils";
import type { LeadImportReview, LeadImportReviewRow, LeadImportRowStatus } from "@/types";

type ReviewFilter =
  | "all"
  | "selected"
  | "in_database"
  | "previously_imported"
  | "duplicate"
  | "remaining"
  | "invalid";

const STATUS_STYLE: Record<LeadImportRowStatus, { label: string; className: string }> = {
  remaining: { label: "Remaining", className: "bg-emerald-50 text-emerald-700" },
  already_existing: { label: "Already exists", className: "bg-amber-50 text-amber-800" },
  previously_imported: { label: "From this file", className: "bg-indigo-50 text-indigo-700" },
  duplicate: { label: "Duplicate", className: "bg-rose-50 text-rose-700" },
  invalid: { label: "Invalid", className: "bg-slate-100 text-slate-600" },
};

function displayCell(value: string): string {
  return value.trim() || "—";
}

function matchesFilter(row: LeadImportReviewRow, filter: ReviewFilter, selected: Set<number>): boolean {
  if (filter === "all") return true;
  if (filter === "selected") return selected.has(row.index);
  if (filter === "in_database") {
    return row.status === "already_existing" || row.status === "previously_imported";
  }
  return row.status === filter;
}

function matchesQuery(row: LeadImportReviewRow, query: string): boolean {
  if (!query) return true;
  const haystack = [
    row.leadName,
    row.phone,
    row.email,
    row.source,
    row.reason,
    row.existingLead?.leadName,
    row.existingLead?.mobileNumber,
    String(row.rowNumber),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return haystack.includes(query);
}

export function ImportReviewStep({
  review,
  importing,
  onBack,
  onImport,
}: {
  review: LeadImportReview;
  importing: boolean;
  onBack: () => void;
  onImport: (rowIndexes: number[], assigneeIds: string[]) => void;
}) {
  const { summary } = review;
  const inDatabase = summary.alreadyExisting + summary.previouslyImported;
  const { users } = useAssignableUsers();
  const [selected, setSelected] = useState<Set<number>>(() => new Set());
  const [assigneeIds, setAssigneeIds] = useState<string[]>([]);
  const [filter, setFilter] = useState<ReviewFilter>("all");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(DEFAULT_PAGE_SIZE);
  const headerRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setSelected(new Set());
    setAssigneeIds([]);
    setFilter("all");
    setQuery("");
    setPage(1);
  }, [review]);

  const normalizedQuery = query.trim().toLowerCase();
  const filtered = useMemo(
    () =>
      review.rows.filter(
        (row) => matchesFilter(row, filter, selected) && matchesQuery(row, normalizedQuery),
      ),
    [review.rows, filter, selected, normalizedQuery],
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageRows = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);
  const pageRemaining = pageRows.filter((row) => row.status === "remaining").map((row) => row.index);
  const remainingIndexes = useMemo(
    () => review.rows.filter((row) => row.status === "remaining").map((row) => row.index),
    [review.rows],
  );
  const selectedIndexes = useMemo(
    () => remainingIndexes.filter((index) => selected.has(index)),
    [remainingIndexes, selected],
  );
  const selectedCount = selectedIndexes.length;
  const selectedOnPage = pageRemaining.filter((index) => selected.has(index)).length;
  const allPageSelected = pageRemaining.length > 0 && selectedOnPage === pageRemaining.length;
  const allRemainingSelected =
    remainingIndexes.length > 0 && selectedCount === remainingIndexes.length;

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  useEffect(() => {
    if (!headerRef.current) return;
    headerRef.current.indeterminate = selectedOnPage > 0 && !allPageSelected;
  }, [selectedOnPage, allPageSelected]);

  function choose(next: ReviewFilter) {
    setFilter((current) => (current === next ? "all" : next));
    setPage(1);
  }

  function togglePage(checked: boolean) {
    setSelected((current) => {
      const next = new Set(current);
      for (const index of pageRemaining) {
        if (checked) next.add(index);
        else next.delete(index);
      }
      return next;
    });
  }

  function toggleRow(index: number, checked: boolean) {
    if (!remainingIndexes.includes(index)) return;
    setSelected((current) => {
      const next = new Set(current);
      if (checked) next.add(index);
      else next.delete(index);
      return next;
    });
  }

  function selectRemaining() {
    setSelected(new Set(remainingIndexes));
    setFilter("remaining");
    setPage(1);
  }

  function confirm() {
    if (selectedIndexes.length === 0) {
      toast.error("Select at least one remaining row to import");
      return;
    }
    const allowed = new Set(users.map((user) => user.id));
    const assignees = assigneeIds.filter((id) => allowed.has(id));
    onImport(selectedIndexes, assignees);
  }

  const importLabel =
    review.repeatFile && allRemainingSelected
      ? `Import remaining (${selectedCount})`
      : `Import selected (${selectedCount})`;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <SummaryCard
          label="Selected"
          value={selectedCount}
          hint={
            selectedOnPage === selectedCount
              ? "Will be imported"
              : `${selectedOnPage} on this page`
          }
          tone="bg-indigo-50 text-indigo-900"
          active={filter === "selected"}
          onClick={() => choose("selected")}
        />
        <SummaryCard
          label="Already existing"
          value={inDatabase}
          hint={
            summary.previouslyImported > 0
              ? `${summary.previouslyImported} from this file`
              : "Matching mobile in the database"
          }
          tone="bg-amber-50 text-amber-950"
          active={filter === "in_database"}
          onClick={() => choose("in_database")}
        />
        <SummaryCard
          label="Duplicates"
          value={summary.duplicate}
          hint="Same mobile elsewhere in this file"
          tone="bg-rose-50 text-rose-950"
          active={filter === "duplicate"}
          onClick={() => choose("duplicate")}
        />
        <SummaryCard
          label="Remaining"
          value={summary.remaining}
          hint="Available to import"
          tone="bg-emerald-50 text-emerald-950"
          active={filter === "remaining"}
          onClick={() => choose("remaining")}
        />
        {summary.invalid > 0 && (
          <SummaryCard
            label="Invalid"
            value={summary.invalid}
            hint="Fix these before they can be imported"
            tone="bg-slate-100 text-slate-800"
            active={filter === "invalid"}
            onClick={() => choose("invalid")}
          />
        )}
      </div>

      {review.repeatFile && (
        <div className="rounded-lg bg-indigo-50 px-4 py-3 text-sm text-indigo-900">
          This file was imported before. {summary.previouslyImported} record
          {summary.previouslyImported === 1 ? "" : "s"} from it{" "}
          {summary.previouslyImported === 1 ? "is" : "are"} already in the database.
          {summary.remaining > 0
            ? ` ${summary.remaining} remaining record${summary.remaining === 1 ? "" : "s"} can still be imported.`
            : " There are no remaining records to import."}{" "}
          <button
            type="button"
            className="font-medium underline"
            onClick={() => choose("previously_imported")}
          >
            Review imported rows
          </button>
        </div>
      )}

      <Card>
        <CardHeader
          title="Review rows"
          subtitle={`Choose which rows from ${review.fileName} to import. Mobile numbers match with or without a country code, and spaces or symbols are ignored. Rows you leave unselected can be imported the next time you upload this file.`}
        />
        <CardBody className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <SearchInput
              value={query}
              onChange={(value) => {
                setQuery(value);
                setPage(1);
              }}
              placeholder="Search name, mobile, or row"
              className="sm:max-w-xs"
            />
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={selectRemaining}
                disabled={importing || remainingIndexes.length === 0 || allRemainingSelected}
              >
                Select all remaining
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() => setSelected(new Set())}
                disabled={importing || selectedCount === 0}
              >
                Clear
              </Button>
              {filter !== "all" && (
                <Button type="button" variant="ghost" onClick={() => choose("all")}>
                  Show all
                </Button>
              )}
            </div>
          </div>

          <div className="overflow-hidden rounded-lg border border-slate-200">
            <div className="overflow-x-auto">
              <table className="w-full border-separate border-spacing-0 text-left text-sm">
                <thead>
                  <tr className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <th className="w-10 border-b border-slate-200 bg-slate-50 px-4 py-3">
                      <input
                        ref={headerRef}
                        type="checkbox"
                        checked={allPageSelected}
                        disabled={pageRemaining.length === 0 || importing}
                        onChange={(event) => togglePage(event.target.checked)}
                        aria-label="Select remaining rows on this page"
                        className="h-4 w-4 rounded border-neutral-300 bg-white accent-black"
                      />
                    </th>
                    <th className="border-b border-slate-200 bg-slate-50 px-4 py-3">Row</th>
                    <th className="border-b border-slate-200 bg-slate-50 px-4 py-3">Name</th>
                    <th className="border-b border-slate-200 bg-slate-50 px-4 py-3">Mobile</th>
                    <th className="border-b border-slate-200 bg-slate-50 px-4 py-3">Status</th>
                    <th className="border-b border-slate-200 bg-slate-50 px-4 py-3">Details</th>
                  </tr>
                </thead>
                <tbody>
                  {pageRows.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-sm text-slate-500">
                        {summary.total === 0 ? "This file has no data rows." : "No rows in this view."}
                      </td>
                    </tr>
                  ) : (
                    pageRows.map((row) => {
                      const style = STATUS_STYLE[row.status];
                      const canSelect = row.status === "remaining";
                      return (
                        <tr key={row.index} className="align-top">
                          <td className="border-b border-slate-100 px-4 py-3">
                            <input
                              type="checkbox"
                              checked={selected.has(row.index)}
                              disabled={!canSelect || importing}
                              onChange={(event) => toggleRow(row.index, event.target.checked)}
                              aria-label={`Select row ${row.rowNumber}`}
                              title={canSelect ? "Include this row" : row.reason}
                              className="h-4 w-4 rounded border-neutral-300 bg-white accent-black disabled:opacity-40"
                            />
                          </td>
                          <td className="border-b border-slate-100 px-4 py-3 text-xs text-slate-500">
                            {row.rowNumber}
                          </td>
                          <td className="border-b border-slate-100 px-4 py-3 text-sm text-slate-800">
                            {displayCell(row.leadName)}
                          </td>
                          <td className="whitespace-nowrap border-b border-slate-100 px-4 py-3 text-sm text-slate-700">
                            {displayCell(row.phone)}
                          </td>
                          <td className="border-b border-slate-100 px-4 py-3">
                            <span
                              className={cn(
                                "inline-flex rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider",
                                style.className,
                              )}
                            >
                              {style.label}
                            </span>
                          </td>
                          <td className="max-w-md border-b border-slate-100 px-4 py-3 text-xs text-slate-600">
                            {row.reason}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
            {filtered.length > 0 && (
              <Pagination
                page={safePage}
                pageSize={pageSize}
                total={filtered.length}
                totalPages={totalPages}
                onPageChange={setPage}
                onPageSizeChange={(size) => {
                  setPageSize(size);
                  setPage(1);
                }}
              />
            )}
          </div>

          <p className="text-xs text-slate-500">
            {`Importing ${selectedCount} of ${summary.total} rows${
              inDatabase > 0
                ? `. ${inDatabase} already exist${inDatabase === 1 ? "s" : ""}`
                : ""
            }${
              summary.duplicate > 0
                ? `. ${summary.duplicate} ${summary.duplicate === 1 ? "is a duplicate" : "are duplicates"} in this file`
                : ""
            }${
              summary.invalid > 0
                ? `. ${summary.invalid} ${summary.invalid === 1 ? "is" : "are"} invalid`
                : ""
            }.`}
          </p>

          {users.length > 0 && (
            <Field
              label="Assign selected leads"
              hint={
                assigneeIds.length > 1
                  ? "These leads are split evenly across the chosen users, in row order."
                  : "Leave empty to use the Lead Owner column, or assign the import to yourself. One user receives every selected lead."
              }
            >
              <MultiSelect
                values={assigneeIds}
                options={users.map((user) => ({ value: user.id, label: user.fullName }))}
                onChange={setAssigneeIds}
                placeholder="Lead owner in the file, or you"
                disabled={importing}
              />
            </Field>
          )}

          <div className="flex justify-between gap-2">
            <Button type="button" variant="outline" onClick={onBack} disabled={importing}>
              <ArrowLeft className="h-4 w-4" /> Back
            </Button>
            <Button type="button" onClick={confirm} loading={importing} disabled={selectedCount === 0}>
              <UploadCloud className="h-4 w-4" /> {importLabel}
            </Button>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}

function SummaryCard({
  label,
  value,
  hint,
  tone,
  active,
  onClick,
}: {
  label: string;
  value: number;
  hint: string;
  tone: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-lg p-4 text-left transition-shadow",
        tone,
        active && "ring-2 ring-indigo-500 ring-offset-2",
      )}
    >
      <p className="text-xs">{label}</p>
      <p className="text-2xl font-semibold">{value}</p>
      <p className="text-[11px] opacity-80">{hint}</p>
    </button>
  );
}
