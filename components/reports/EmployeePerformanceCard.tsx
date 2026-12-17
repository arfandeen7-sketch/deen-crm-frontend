"use client";

import { AlertTriangle, Bell, Star } from "lucide-react";
import { cn, formatCurrency } from "@/lib/utils";
import { UserAvatar } from "@/components/ui/Avatar";
import { RoleBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DonutChart } from "@/components/charts/DonutChart";
import { Sparkline } from "@/components/charts/Sparkline";
import type { EmployeePerformance } from "@/types";

function activeConvertedHint(total: number, converted: number): string | undefined {
  if (converted <= 0) return undefined;
  const active = Math.max(0, total - converted);
  return `${active.toLocaleString()} active · ${converted.toLocaleString()} converted to owner`;
}

function scoreColor(score: number): string {
  if (score >= 75) return "bg-emerald-100 text-emerald-700 ring-emerald-600/20";
  if (score >= 50) return "bg-amber-100 text-amber-700 ring-amber-600/20";
  return "bg-rose-100 text-rose-700 ring-rose-600/20";
}

export function EmployeePerformanceCard({
  item,
  pinned,
  onTogglePin,
  onSendReminder,
  sendingReminder,
  onViewReport,
  onViewLeads,
  onViewDailyReport,
}: {
  item: EmployeePerformance;
  pinned?: boolean;
  onTogglePin?: () => void;
  onSendReminder?: () => void;
  sendingReminder?: boolean;
  onViewReport?: () => void;
  onViewLeads?: () => void;
  onViewDailyReport?: () => void;
}) {
  const lowTouch = item.touchRate < 50;
  const highMissed = item.missedFollowUps >= 5;
  const donutData = Object.entries(item.statusBreakdown ?? {}).map(([label, value]) => ({ label, value }));
  const convertedInPeriod = item.ownersFromConvert ?? 0;
  const convertedOutsidePeriod = item.ownersConvertedOutsideRange ?? 0;
  const manualTotal = item.manuallyCreated ?? 0;
  const manualConverted = item.manuallyCreatedConverted ?? 0;
  const masterTotal = item.masterAssigned ?? 0;
  const masterConverted = item.masterAssignedConverted ?? 0;
  const metrics = [
    { label: "Total Leads", value: item.assigned.toLocaleString(), className: "text-slate-900", hint: "Selected period" },
    { label: "Manually Created", value: manualTotal.toLocaleString(), className: "text-indigo-600", hint: activeConvertedHint(manualTotal, manualConverted) },
    { label: "Master Assigned", value: masterTotal.toLocaleString(), className: "text-violet-700", hint: activeConvertedHint(masterTotal, masterConverted) },
    { label: "Owners Created Manually", value: (item.ownersCreatedManually ?? 0).toLocaleString(), className: "text-amber-700" },
    { label: "Converted in period", value: convertedInPeriod.toLocaleString(), className: "text-orange-700", hint: "Part of the lead count" },
    { label: "Outside this period", value: convertedOutsidePeriod.toLocaleString(), className: "text-slate-600", hint: "Assigned before these dates" },
    { label: "Touch Rate", value: `${item.touchRate.toFixed(0)}%`, className: "text-emerald-600" },
    { label: "Conversion", value: `${item.conversionRate.toFixed(0)}%`, className: "text-slate-900" },
    { label: "Follow Up", value: `${item.followUpCompletionRate.toFixed(0)}%`, className: "text-sky-600" },
    { label: "Deal Closed", value: (item.dealsClosed ?? 0).toLocaleString(), className: "text-teal-700" },
    { label: "Sales", value: formatCurrency(item.salesAmount ?? 0), className: "text-teal-800" },
    { label: "Missed Follow Ups", value: item.missedFollowUps.toLocaleString(), className: "text-rose-600" },
  ];

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-start justify-between gap-3 border-b border-slate-100 p-4">
        <div className="flex items-start gap-3">
          <UserAvatar name={item.fullName} size="lg" />
          <div>
            <p className="text-sm font-semibold text-slate-900">{item.fullName}</p>
            <div className="mt-1 flex flex-wrap items-center gap-1.5">
              {item.role && <RoleBadge role={item.role} />}
              {item.department && (
                <span className="text-xs text-slate-500">{item.department}</span>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ring-inset", scoreColor(item.performanceScore))}>
            {item.performanceScore}
          </span>
          {onTogglePin && (
            <button
              onClick={onTogglePin}
              title={pinned ? "Unpin" : "Pin to top"}
              className={cn("rounded p-1 hover:bg-slate-100", pinned ? "text-amber-500" : "text-slate-300")}
            >
              <Star className="h-4 w-4" fill={pinned ? "currentColor" : "none"} />
            </button>
          )}
        </div>
      </div>

      {(lowTouch || highMissed || item.performanceScore >= 75) && (
        <div className={cn(
          "flex flex-wrap gap-2 border-b border-slate-100 px-4 py-2",
          item.performanceScore >= 75 ? "bg-emerald-50/60" : "bg-rose-50/60"
        )}>
          {item.performanceScore >= 75 ? (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600">
              <Star className="h-3.5 w-3.5" /> On track
            </span>
          ) : (
            <>
              {lowTouch && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-rose-600">
                  <AlertTriangle className="h-3.5 w-3.5" /> Low touch rate
                </span>
              )}
              {highMissed && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-rose-600">
                  <AlertTriangle className="h-3.5 w-3.5" /> {item.missedFollowUps} missed follow-ups
                </span>
              )}
            </>
          )}
        </div>
      )}

      <div className="grid grid-cols-3 gap-3 p-4 text-center">
        {metrics.map((metric) => (
          <div key={metric.label}>
            <p className={cn("text-lg font-semibold tabular-nums", metric.className)}>{metric.value}</p>
            <p className="text-[11px] text-slate-500">{metric.label}</p>
            {"hint" in metric && metric.hint ? (
              <p className="text-[10px] leading-tight text-slate-400">{metric.hint}</p>
            ) : null}
          </div>
        ))}
      </div>
      {convertedOutsidePeriod > 0 && (
        <p className="border-t border-slate-100 px-4 py-2 text-[11px] leading-snug text-slate-500">
          {convertedInPeriod.toLocaleString()} of the {item.assigned.toLocaleString()} leads in this period were converted to owners.{" "}
          {convertedOutsidePeriod.toLocaleString()} more were converted during these dates from leads assigned before the period, so they are not part of that lead count.
        </p>
      )}

      <div className="grid grid-cols-2 gap-4 border-t border-slate-100 px-4 py-3">
        <div>
          <p className="mb-1 text-[11px] font-medium uppercase text-slate-400">Status Mix</p>
          <DonutChart data={donutData} size="sm" showLegend={false} />
        </div>
        <div>
          <p className="mb-1 text-[11px] font-medium uppercase text-slate-400">Last 7 Days</p>
          <Sparkline data={item.weeklyActivity} />
        </div>
      </div>

      <div className="flex items-stretch gap-2 border-t border-slate-100 p-3">
        <div className="grid flex-1 grid-cols-3 gap-2">
          <Button
            variant="outline"
            size="sm"
            className="h-auto min-h-8 w-full whitespace-normal px-1 py-1.5 text-center text-[11px] leading-tight"
            onClick={onViewLeads}
            disabled={!onViewLeads}
          >
            View All Leads
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="h-auto min-h-8 w-full whitespace-normal px-1 py-1.5 text-center text-[11px] leading-tight"
            onClick={onViewReport}
            disabled={!onViewReport}
          >
            Full Report
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="h-auto min-h-8 w-full whitespace-normal px-1 py-1.5 text-center text-[11px] leading-tight"
            onClick={onViewDailyReport}
            disabled={!onViewDailyReport}
          >
            Daily Report
          </Button>
        </div>
        {highMissed && onSendReminder && (
          <Button size="sm" variant="ghost" loading={sendingReminder} onClick={onSendReminder} title="Send reminder" className="shrink-0 px-2">
            <Bell className="h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
}
