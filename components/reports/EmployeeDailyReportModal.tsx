"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CalendarClock, ExternalLink, RefreshCw } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { UserAvatar } from "@/components/ui/Avatar";
import { RoleBadge, StatusBadge } from "@/components/ui/Badge";
import { LoadingState, EmptyState } from "@/components/ui/States";
import { useEmployeeDailyReport } from "@/hooks/useLeadReports";
import { getErrorMessage } from "@/services/api/client";
import { cn, displayValue, formatDate, humanize, uaeDateISO } from "@/lib/utils";
import type { EmployeeDailyFollowUp, EmployeeDailyReport, EmployeePerformance, UserRole } from "@/types";

const QUICK_RANGES = [
  { label: "Today", from: 0, to: 0 },
  { label: "Yesterday", from: -1, to: -1 },
  { label: "Last 7 days", from: -6, to: 0 },
  { label: "Last 30 days", from: -29, to: 0 },
] as const;

const TABS = [
  { id: "timeline", label: "Timeline" },
  { id: "leads", label: "Leads" },
  { id: "followups", label: "Follow-ups" },
  { id: "owners", label: "Owners" },
] as const;

type TabId = (typeof TABS)[number]["id"];

const FOLLOWUP_GROUPS: { key: keyof EmployeeDailyReport["followUps"]; label: string; className: string }[] = [
  { key: "created", label: "Created", className: "bg-sky-50 text-sky-700" },
  { key: "completed", label: "Completed", className: "bg-emerald-50 text-emerald-700" },
  { key: "missed", label: "Missed", className: "bg-rose-50 text-rose-700" },
  { key: "upcoming", label: "Upcoming", className: "bg-amber-50 text-amber-700" },
  { key: "rescheduled", label: "Rescheduled", className: "bg-violet-50 text-violet-700" },
];

function formatStamp(value: string | null | undefined, withDate: boolean): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  const time = date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Dubai",
  });
  if (!withDate) return time;
  const day = date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    timeZone: "Asia/Dubai",
  });
  return `${day}, ${time}`;
}

function RecordLink({
  href,
  label,
  onClose,
}: {
  href: string;
  label: string;
  onClose: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClose}
      className="inline-flex items-center gap-1 font-medium text-slate-800 hover:text-slate-950 hover:underline"
    >
      {label}
      <ExternalLink className="h-3 w-3 text-slate-400" />
    </Link>
  );
}

function SummaryCard({ label, value, className }: { label: string; value: number; className: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-center">
      <p className={cn("text-xl font-semibold tabular-nums", className)}>{value.toLocaleString()}</p>
      <p className="mt-0.5 text-[11px] leading-tight text-slate-500">{label}</p>
    </div>
  );
}

function TruncationNote({ total, shown }: { total: number; shown: number }) {
  if (total <= shown) return null;
  return (
    <p className="px-4 py-2 text-xs text-slate-500">
      Showing {shown.toLocaleString()} of {total.toLocaleString()}. Narrow the dates to see the rest.
    </p>
  );
}

export function EmployeeDailyReportModal({
  open,
  onClose,
  employee,
  dateFrom,
  dateTo,
}: {
  open: boolean;
  onClose: () => void;
  employee?: EmployeePerformance;
  dateFrom?: string;
  dateTo?: string;
}) {
  const cardRange = useMemo(
    () => ({
      dateFrom: dateFrom || uaeDateISO(),
      dateTo: dateTo || dateFrom || uaeDateISO(),
    }),
    [dateFrom, dateTo],
  );
  const [range, setRange] = useState(cardRange);
  const [tab, setTab] = useState<TabId>("timeline");

  useEffect(() => {
    if (open) {
      setRange(cardRange);
      setTab("timeline");
    }
  }, [open, employee?.userId, cardRange]);

  const report = useEmployeeDailyReport(employee?.userId, range, open);
  const data = report.data;
  const multiDay = range.dateFrom !== range.dateTo;
  const stamp = (value: string | null | undefined) => formatStamp(value, multiDay);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Daily Report · ${employee?.fullName ?? ""}`}
      description="Activity recorded for this employee on the selected dates."
      size="2xl"
    >
      {!employee ? (
        <EmptyState title="No employee selected" />
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <CalendarClock className="h-4 w-4 text-slate-500" />
            <span className="text-sm font-medium text-slate-700">Date</span>
            <input
              type="date"
              value={range.dateFrom}
              max={range.dateTo}
              onChange={(event) => setRange((prev) => ({ ...prev, dateFrom: event.target.value }))}
              className="h-9 rounded-lg border border-slate-300 px-2 text-sm text-slate-700"
            />
            <span className="text-sm text-slate-400">to</span>
            <input
              type="date"
              value={range.dateTo}
              min={range.dateFrom}
              onChange={(event) => setRange((prev) => ({ ...prev, dateTo: event.target.value }))}
              className="h-9 rounded-lg border border-slate-300 px-2 text-sm text-slate-700"
            />
            <div className="ml-auto flex flex-wrap items-center gap-2">
              {QUICK_RANGES.map((preset) => (
                <Button
                  key={preset.label}
                  size="sm"
                  variant="ghost"
                  onClick={() => setRange({ dateFrom: uaeDateISO(preset.from), dateTo: uaeDateISO(preset.to) })}
                >
                  {preset.label}
                </Button>
              ))}
              <Button size="sm" variant="outline" onClick={() => setRange(cardRange)}>
                <RefreshCw className="h-3.5 w-3.5" />
                <span className="ml-2">Reset</span>
              </Button>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4">
            <UserAvatar name={employee.fullName} size="lg" />
            <div>
              <p className="text-base font-semibold text-slate-900">{data?.employee.fullName ?? employee.fullName}</p>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-slate-500">
                {(data?.employee.role ?? employee.role) && (
                  <RoleBadge role={(data?.employee.role ?? employee.role) as UserRole} />
                )}
                {(data?.employee.department ?? employee.department) && (
                  <span>{data?.employee.department ?? employee.department}</span>
                )}
              </div>
            </div>
            <p className="ml-auto text-xs text-slate-400">
              {range.dateFrom === range.dateTo ? range.dateFrom : `${range.dateFrom} → ${range.dateTo}`}
            </p>
          </div>

          {report.isLoading ? (
            <LoadingState label="Loading daily report…" />
          ) : report.isError ? (
            <EmptyState title="Couldn't load this daily report" message={getErrorMessage(report.error)} />
          ) : data ? (
            <>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-7">
                <SummaryCard label="Total Leads Worked On" value={data.summary.totalLeadsWorkedOn} className="text-slate-900" />
                <SummaryCard label="Leads Updated" value={data.summary.leadsUpdated} className="text-indigo-700" />
                <SummaryCard label="Follow-ups Created" value={data.summary.followUpsCreated} className="text-sky-700" />
                <SummaryCard label="Follow-ups Completed" value={data.summary.followUpsCompleted} className="text-emerald-700" />
                <SummaryCard label="Missed Follow-ups" value={data.summary.missedFollowUps} className="text-rose-600" />
                <SummaryCard label="New Owners Created" value={data.summary.newOwnersCreated} className="text-amber-700" />
                <SummaryCard label="Leads Converted to Owners" value={data.summary.leadsConvertedToOwners} className="text-orange-700" />
              </div>

              <div className="flex flex-wrap gap-2 border-b border-slate-200">
                {TABS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    className={cn(
                      "border-b-2 px-3 py-2 text-sm font-medium",
                      tab === item.id
                        ? "border-slate-900 text-slate-900"
                        : "border-transparent text-slate-500 hover:text-slate-800",
                    )}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {tab === "timeline" && <Timeline data={data} stamp={stamp} onClose={onClose} />}
              {tab === "leads" && <Leads data={data} stamp={stamp} onClose={onClose} />}
              {tab === "followups" && <FollowUps data={data} stamp={stamp} onClose={onClose} />}
              {tab === "owners" && <Owners data={data} stamp={stamp} onClose={onClose} />}
            </>
          ) : (
            <EmptyState title="No report data" />
          )}
        </div>
      )}
    </Modal>
  );
}

function Timeline({
  data,
  stamp,
  onClose,
}: {
  data: EmployeeDailyReport;
  stamp: (value: string | null | undefined) => string;
  onClose: () => void;
}) {
  const rows = data.timeline.rows;
  if (rows.length === 0) {
    return <EmptyState title="No activity in this range" message="Status changes, follow-ups, and owner actions will appear here." />;
  }
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200">
      <ul className="divide-y divide-slate-100">
        {rows.map((event) => (
          <li key={event.id} className="flex flex-wrap items-start gap-3 px-4 py-3 text-sm">
            <span className="w-28 shrink-0 pt-0.5 text-xs font-medium tabular-nums text-slate-500">
              {stamp(event.at)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-medium text-slate-800">{event.title}</p>
              <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                {event.lead && (
                  <RecordLink href={`/leads/${event.lead.id}`} label={event.lead.name} onClose={onClose} />
                )}
                {event.lead && <span>{displayValue(event.lead.mobileNumber)}</span>}
                {event.owner && (
                  <RecordLink href={`/owners/${event.owner.id}`} label={event.owner.name} onClose={onClose} />
                )}
                {event.dueAt && <span>Due {stamp(event.dueAt)}</span>}
                {event.detail && <span>{event.detail}</span>}
              </div>
            </div>
          </li>
        ))}
      </ul>
      <TruncationNote total={data.timeline.total} shown={rows.length} />
    </div>
  );
}

function Leads({
  data,
  stamp,
  onClose,
}: {
  data: EmployeeDailyReport;
  stamp: (value: string | null | undefined) => string;
  onClose: () => void;
}) {
  const worked = data.leads.worked.rows;
  const untouched = data.leads.untouchedLeads.rows;
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <SummaryCard label="Contacted" value={data.leads.contacted} className="text-slate-900" />
        <SummaryCard label="Followed up" value={data.leads.followedUp} className="text-sky-700" />
        <SummaryCard label="Updated" value={data.leads.updated} className="text-indigo-700" />
        <SummaryCard label="Untouched or pending" value={data.leads.untouched} className="text-rose-600" />
      </div>

      <section className="overflow-hidden rounded-xl border border-slate-200">
        <div className="border-b border-slate-100 px-4 py-3">
          <p className="text-sm font-semibold text-slate-800">Leads worked on</p>
          <p className="text-xs text-slate-500">Each row is a lead this employee changed, followed up, or otherwise handled.</p>
        </div>
        {worked.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-slate-400">No leads were worked on in this range.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/60 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-2.5">Lead</th>
                  <th className="px-4 py-2.5">Created</th>
                  <th className="px-4 py-2.5">Worked</th>
                  <th className="px-4 py-2.5">Previous status</th>
                  <th className="px-4 py-2.5">Updated status</th>
                  <th className="px-4 py-2.5">Status history</th>
                  <th className="px-4 py-2.5">Last activity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {worked.map((lead) => (
                  <tr key={lead.leadId} className="align-top">
                    <td className="px-4 py-3">
                      <RecordLink href={`/leads/${lead.leadId}`} label={lead.leadName} onClose={onClose} />
                      <p className="text-xs text-slate-400">{displayValue(lead.mobileNumber)}</p>
                      <p className="mt-1"><StatusBadge status={lead.currentStatus} /></p>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{formatDate(lead.createdAt)}</td>
                    <td className="px-4 py-3 text-slate-600">
                      <p>{stamp(lead.firstWorkedAt)}</p>
                      {lead.firstWorkedAt !== lead.lastWorkedAt && (
                        <p className="text-xs text-slate-400">until {stamp(lead.lastWorkedAt)}</p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{displayValue(lead.previousStatus)}</td>
                    <td className="px-4 py-3 text-slate-700">{displayValue(lead.updatedStatus)}</td>
                    <td className="px-4 py-3">
                      {lead.statusChanges.length === 0 ? (
                        <span className="text-slate-400">No status change</span>
                      ) : (
                        <ul className="space-y-1 text-xs text-slate-600">
                          {lead.statusChanges.map((change) => (
                            <li key={change.id}>
                              {stamp(change.at)} · {displayValue(change.previousStatus)} → {change.newStatus}
                            </li>
                          ))}
                        </ul>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {stamp(lead.lastWorkedAt)}
                      <p className="mt-1">{lead.actions.map(humanize).join(", ")}</p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <TruncationNote total={data.leads.worked.total} shown={worked.length} />
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-200">
        <div className="border-b border-slate-100 px-4 py-3">
          <p className="text-sm font-semibold text-slate-800">Untouched or pending</p>
          <p className="text-xs text-slate-500">
            Assigned leads, still open, with no work by this employee on the selected dates.
          </p>
        </div>
        {untouched.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-slate-400">No untouched or pending leads in this range.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/60 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-2.5">Lead</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5">Created</th>
                  <th className="px-4 py-2.5">Assigned</th>
                  <th className="px-4 py-2.5">Follow-up</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {untouched.map((lead) => (
                  <tr key={lead.leadId}>
                    <td className="px-4 py-3">
                      <RecordLink href={`/leads/${lead.leadId}`} label={lead.leadName} onClose={onClose} />
                      <p className="text-xs text-slate-400">{displayValue(lead.mobileNumber)}</p>
                    </td>
                    <td className="px-4 py-3"><StatusBadge status={lead.leadStatus} /></td>
                    <td className="px-4 py-3 text-slate-600">{formatDate(lead.createdAt)}</td>
                    <td className="px-4 py-3 text-slate-600">{formatDate(lead.assignedAt)}</td>
                    <td className="px-4 py-3 text-slate-600">{lead.followUpDate ? stamp(lead.followUpDate) : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <TruncationNote total={data.leads.untouchedLeads.total} shown={untouched.length} />
      </section>
    </div>
  );
}

function FollowUps({
  data,
  stamp,
  onClose,
}: {
  data: EmployeeDailyReport;
  stamp: (value: string | null | undefined) => string;
  onClose: () => void;
}) {
  const [kind, setKind] = useState<keyof EmployeeDailyReport["followUps"] | "all">("all");
  const groups = FOLLOWUP_GROUPS.map((group) => ({ ...group, list: data.followUps[group.key] }));
  const allTotal = groups.reduce((sum, group) => sum + group.list.total, 0);
  const rows: EmployeeDailyFollowUp[] = (kind === "all"
    ? groups.flatMap((group) => group.list.rows)
    : data.followUps[kind].rows
  ).slice().sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0));
  const total = kind === "all" ? allTotal : data.followUps[kind].total;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <FilterChip active={kind === "all"} onClick={() => setKind("all")} label={`All (${allTotal.toLocaleString()})`} />
        {groups.map((group) => (
          <FilterChip
            key={group.key}
            active={kind === group.key}
            onClick={() => setKind(group.key)}
            label={`${group.label} (${group.list.total.toLocaleString()})`}
            className={group.className}
          />
        ))}
      </div>
      <p className="text-xs text-slate-500">
        Created, completed, and rescheduled counts are actions this employee took. Missed counts are appointments whose time passed with no completion. Upcoming counts are follow-ups that are still ahead.
      </p>
      <div className="overflow-hidden rounded-xl border border-slate-200">
        {rows.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-slate-400">No follow-ups in this view.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/60 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-2.5">Lead</th>
                  <th className="px-4 py-2.5">Type</th>
                  <th className="px-4 py-2.5">When</th>
                  <th className="px-4 py-2.5">Due</th>
                  <th className="px-4 py-2.5">Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {rows.map((row) => (
                  <tr key={row.id}>
                    <td className="px-4 py-3">
                      <RecordLink href={`/leads/${row.leadId}`} label={row.leadName} onClose={onClose} />
                      <p className="text-xs text-slate-400">{displayValue(row.mobileNumber)}</p>
                    </td>
                    <td className="px-4 py-3 capitalize text-slate-700">{row.kind}</td>
                    <td className="px-4 py-3 text-slate-600">{stamp(row.at)}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {stamp(row.dueAt)}
                      {row.previousDueAt && row.previousDueAt !== row.dueAt && (
                        <p className="text-xs text-slate-400">was {stamp(row.previousDueAt)}</p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-500">{displayValue(row.note)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <TruncationNote total={total} shown={rows.length} />
      </div>
    </div>
  );
}

function FilterChip({
  active,
  label,
  onClick,
  className,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-full px-3 py-1 text-xs font-medium",
        active ? "bg-slate-900 text-white" : className ?? "bg-slate-100 text-slate-600",
      )}
    >
      {label}
    </button>
  );
}

function Owners({
  data,
  stamp,
  onClose,
}: {
  data: EmployeeDailyReport;
  stamp: (value: string | null | undefined) => string;
  onClose: () => void;
}) {
  const created = data.owners.created.rows;
  const converted = data.owners.converted.rows;
  return (
    <div className="space-y-5">
      <section className="overflow-hidden rounded-xl border border-slate-200">
        <div className="border-b border-slate-100 px-4 py-3">
          <p className="text-sm font-semibold text-slate-800">New owners created directly</p>
          <p className="text-xs text-slate-500">Owners added from the owner form. Imports and lead conversions are left out of this list.</p>
        </div>
        {created.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-slate-400">No owners were created directly in this range.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/60 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-2.5">Owner</th>
                  <th className="px-4 py-2.5">Mobile</th>
                  <th className="px-4 py-2.5">Email</th>
                  <th className="px-4 py-2.5">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {created.map((owner) => (
                  <tr key={owner.id}>
                    <td className="px-4 py-3">
                      <RecordLink href={`/owners/${owner.id}`} label={owner.fullName} onClose={onClose} />
                    </td>
                    <td className="px-4 py-3 text-slate-600">{displayValue(owner.mobileNumber)}</td>
                    <td className="px-4 py-3 text-slate-600">{displayValue(owner.email)}</td>
                    <td className="px-4 py-3 text-slate-600">{stamp(owner.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <TruncationNote total={data.owners.created.total} shown={created.length} />
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-200">
        <div className="border-b border-slate-100 px-4 py-3">
          <p className="text-sm font-semibold text-slate-800">Leads converted into owners</p>
        </div>
        {converted.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-slate-400">No leads were converted in this range.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/60 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-2.5">Lead</th>
                  <th className="px-4 py-2.5">Owner</th>
                  <th className="px-4 py-2.5">Converted</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {converted.map((row) => (
                  <tr key={row.id}>
                    <td className="px-4 py-3">
                      <RecordLink href={`/leads/${row.leadId}`} label={row.leadName} onClose={onClose} />
                      <p className="text-xs text-slate-400">{displayValue(row.mobileNumber)}</p>
                    </td>
                    <td className="px-4 py-3">
                      {row.ownerId ? (
                        <>
                          <RecordLink href={`/owners/${row.ownerId}`} label={row.ownerName ?? "Owner"} onClose={onClose} />
                          <p className="text-xs text-slate-400">{displayValue(row.ownerMobile)}</p>
                        </>
                      ) : (
                        <span className="text-slate-400">Owner record unavailable</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{stamp(row.at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <TruncationNote total={data.owners.converted.total} shown={converted.length} />
      </section>
    </div>
  );
}
