import type { UserRole } from "@/types";

export const APP_NAME = "DEEN Properties CRM";

/** Polling intervals — used as refetchInterval on TanStack Query hooks. */
export const POLL_FAST = 20_000;  // 20 s — live lists: leads, dashboard, follow-ups, attendance, notifications
export const POLL_SLOW = 60_000;  // 60 s — reference data: users, brokers, employees, leave, payslips

export const TOKEN_STORAGE_KEY = "deen_crm_token";

export const PAGE_SIZES = [25, 50, 100] as const;
export const DEFAULT_PAGE_SIZE = 25;

export const ROLE_LABELS: Record<UserRole, string> = {
  master: "Master Administrator",
  hr_manager: "HR Manager",
  sales_manager: "Sales Manager",
  sales_executive: "Sales Executive",
};

export const ROLE_BADGE_CLASSES: Record<UserRole, string> = {
  master: "bg-violet-100 text-violet-700",
  hr_manager: "bg-pink-100 text-pink-700",
  sales_manager: "bg-blue-100 text-blue-700",
  sales_executive: "bg-emerald-100 text-emerald-700",
};

/** Fixed CRM pipeline. Lead status is not a dynamic field. */
export const LEAD_STATUSES = [
  "Fresh",
  "Contact Attempted",
  "Connected",
  "Qualified Prospect",
  "Requirement Confirmed",
  "Opportunities Shared",
  "Meeting Scheduled",
  "Viewing Scheduled",
  "Negotiation in Progress",
  "Offer Submitted",
  "Booking in Progress",
  "Deal Secured",
  "Deal Closed",
  "Future Opportunity",
  "Unresponsive",
  "Lost / Not Proceeding",
] as const;

// Lead status -> badge color.
export const LEAD_STATUS_COLORS: Record<string, string> = {
  Fresh: "bg-sky-100 text-sky-700",
  "Contact Attempted": "bg-slate-100 text-slate-600",
  Connected: "bg-blue-100 text-blue-700",
  "Qualified Prospect": "bg-emerald-100 text-emerald-700",
  "Requirement Confirmed": "bg-indigo-100 text-indigo-700",
  "Opportunities Shared": "bg-violet-100 text-violet-700",
  "Meeting Scheduled": "bg-amber-100 text-amber-700",
  "Viewing Scheduled": "bg-orange-100 text-orange-700",
  "Negotiation in Progress": "bg-amber-100 text-amber-800",
  "Offer Submitted": "bg-sky-100 text-sky-800",
  "Booking in Progress": "bg-indigo-100 text-indigo-800",
  "Deal Secured": "bg-emerald-100 text-emerald-800",
  "Deal Closed": "bg-teal-100 text-teal-800",
  "Future Opportunity": "bg-slate-100 text-slate-700",
  Unresponsive: "bg-orange-100 text-orange-700",
  "Lost / Not Proceeding": "bg-rose-100 text-rose-700",
};

// Statuses considered a "conversion" for KPI/performance calculations.
export const CONVERTED_LEAD_STATUSES = ["Interested", "Existing Client"];

/** Exact lead_status value that records a sale (must be one of LEAD_STATUSES). */
export const DEAL_CLOSED_STATUS = "Deal Closed";

// Funnel stage order used for the (approximate, snapshot-based) Lead Funnel
// chart. A true progression funnel requires backend aggregation over
// lead_status_history — see reports page summary notes.
export const LEAD_FUNNEL_STAGES = ["Fresh", "Interested", "Existing Client"];

export const LEAD_PRIORITY_COLORS: Record<string, string> = {
  Hot: "bg-rose-100 text-rose-700",
  Warm: "bg-amber-100 text-amber-700",
  Cold: "bg-sky-100 text-sky-700",
};

export const BROKER_STATUS_COLORS: Record<string, string> = {
  active: "bg-emerald-100 text-emerald-700",
  inactive: "bg-slate-100 text-slate-600",
  suspended: "bg-rose-100 text-rose-700",
};

export const ATTENDANCE_STATUS_COLORS: Record<string, string> = {
  present: "bg-emerald-100 text-emerald-700",
  absent: "bg-rose-100 text-rose-700",
  half_day: "bg-amber-100 text-amber-700",
  late: "bg-orange-100 text-orange-700",
  leave: "bg-sky-100 text-sky-700",
  weekend: "bg-slate-100 text-slate-500",
  holiday: "bg-violet-100 text-violet-700",
};

export const LEAVE_STATUS_COLORS: Record<string, string> = {
  pending: "bg-amber-100 text-amber-700",
  hr_approved: "bg-sky-100 text-sky-700",
  approved: "bg-emerald-100 text-emerald-700",
  rejected: "bg-rose-100 text-rose-700",
  cancelled: "bg-slate-100 text-slate-600",
};

export const LEAVE_STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  hr_approved: "HR Approved",
  approved: "Approved",
  rejected: "Rejected",
  cancelled: "Cancelled",
};

export const REGULARIZATION_STATUS_COLORS: Record<string, string> = {
  pending: "bg-amber-100 text-amber-700",
  approved: "bg-emerald-100 text-emerald-700",
  rejected: "bg-rose-100 text-rose-700",
};

export const REGULARIZATION_STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
};

export const REGULARIZATION_REQUEST_TYPE_LABELS: Record<string, string> = {
  missed_check_in: "Missed Check-In",
  missed_check_out: "Missed Check-Out",
  wrong_check_in_time: "Wrong Check-In Time",
  wrong_check_out_time: "Wrong Check-Out Time",
  wrong_working_hours: "Wrong Working Hours",
  wrong_attendance_status: "Wrong Attendance Status",
  other: "Other",
};

export const PAYROLL_STATUS_COLORS: Record<string, string> = {
  draft: "bg-slate-100 text-slate-600",
  generated: "bg-sky-100 text-sky-700",
  sent: "bg-emerald-100 text-emerald-700",
};

export const EMPLOYMENT_STATUS_COLORS: Record<string, string> = {
  active: "bg-emerald-100 text-emerald-700",
  on_leave: "bg-sky-100 text-sky-700",
  suspended: "bg-orange-100 text-orange-700",
  resigned: "bg-slate-100 text-slate-600",
  terminated: "bg-rose-100 text-rose-700",
};

// Official shift timing (Asia/Dubai)
export const SHIFT_CONFIG = {
  timezone: "Asia/Dubai",
  startTime: "09:30",
  endTime: "18:30",
  workingHours: 9,
  lateThreshold: "09:45",
  halfDayThreshold: "10:30",
} as const;

export const SERVICE_TYPES = ["Buy", "Sell", "Rent", "Mortgage"] as const;

export interface ModuleAccessOption {
  key: string;
  label: string;
  group: string;
}

export const MODULE_ACCESS_OPTIONS: ModuleAccessOption[] = [
  { key: "leads", label: "Leads", group: "Leads & Sales" },
  { key: "leads.reports", label: "Leads Reports", group: "Leads & Sales" },
  { key: "followup", label: "Follow-up", group: "Leads & Sales" },
  { key: "brokers", label: "Brokers", group: "Leads & Sales" },
  { key: "users", label: "Users", group: "Administration" },
  { key: "dynamic-fields", label: "Dynamic Fields", group: "Administration" },
  { key: "hrms.attendance", label: "Attendance", group: "HRMS" },
  { key: "hrms.leave", label: "Leave", group: "HRMS" },
  { key: "hrms.payroll", label: "Payroll", group: "HRMS" },
  { key: "hrms.employees", label: "Employees", group: "HRMS" },
];

export const MODULE_ACCESS_KEYS = MODULE_ACCESS_OPTIONS.map((m) => m.key);

// Categories managed in the Dynamic Fields screen.
// `slug` is the URL segment; `category` is the backend dynamic_fields.category value.
export const MANAGED_DYNAMIC_CATEGORIES = [
  { slug: "lead-priority", category: "lead_priority", label: "Lead Priority" },
  { slug: "lead-source", category: "source", label: "Lead Source" },
  { slug: "projects", category: "project_name", label: "Project Names" },
  { slug: "department", category: "department", label: "Departments" },
  { slug: "designation", category: "designation", label: "Designations" },
  { slug: "bank-name", category: "bank_name", label: "Bank Names" },
] as const;

// ── Integrations ────────────────────────────────────────────────────────────

export const INTEGRATION_STATUS_COLORS: Record<string, string> = {
  pending: "bg-amber-100 text-amber-700",
  active: "bg-emerald-100 text-emerald-700",
  error: "bg-rose-100 text-rose-700",
  reauthorization_required: "bg-orange-100 text-orange-700",
  disconnected: "bg-slate-100 text-slate-600",
};

export const INTEGRATION_HEALTH_COLORS: Record<string, string> = {
  healthy: "bg-emerald-100 text-emerald-700",
  degraded: "bg-amber-100 text-amber-700",
  down: "bg-rose-100 text-rose-700",
  unknown: "bg-slate-100 text-slate-500",
};

export const SYNC_JOB_STATUS_COLORS: Record<string, string> = {
  queued: "bg-sky-100 text-sky-700",
  running: "bg-amber-100 text-amber-700",
  completed: "bg-emerald-100 text-emerald-700",
  failed: "bg-rose-100 text-rose-700",
  dead_letter: "bg-slate-100 text-slate-600",
};

export const WEBHOOK_EVENT_STATUS_COLORS: Record<string, string> = {
  received: "bg-sky-100 text-sky-700",
  queued: "bg-slate-100 text-slate-600",
  processing: "bg-amber-100 text-amber-700",
  processed: "bg-emerald-100 text-emerald-700",
  retryable_failed: "bg-orange-100 text-orange-700",
  duplicate: "bg-violet-100 text-violet-700",
  dead_letter: "bg-rose-100 text-rose-700",
};

export const CONNECTED_ACCOUNT_TYPE_LABELS: Record<string, string> = {
  meta_page: "Facebook Page",
  meta_instagram_business: "Instagram Business",
  meta_ad_account: "Meta Ad Account",
  google_customer: "Google Ads Customer",
};
