import { Link } from "@inertiajs/react";

import type { Funnel, Status } from "../types";

interface FunnelSummaryProps {
  funnel: Funnel;
}

interface Stage {
  key: keyof Funnel;
  label: string;
  // The list filter this stage links to. The list filters by status only, so a rejection
  // links to Closed.
  status: Status;
  // The same hue as the status badge.
  color: string;
}

// Applied onward, in pipeline order. "Applied" reads as "Awaiting reply" here so it is not
// confused with the "Applied in total" figure above it.
const STAGES: Stage[] = [
  { key: "applied", label: "Awaiting reply", status: "applied", color: "bg-cyan-500" },
  { key: "talking", label: "Talking", status: "talking", color: "bg-indigo-500" },
  { key: "interviewing", label: "Interviewing", status: "interviewing", color: "bg-amber-500" },
  { key: "offer", label: "Offer", status: "offer", color: "bg-emerald-500" },
  { key: "rejected", label: "Rejected", status: "closed", color: "bg-slate-400" },
];

// The whole search at a glance: how many applications, and how far each one got.
export default function FunnelSummary({ funnel }: FunnelSummaryProps) {
  // Bars are relative to the fullest stage; `1` avoids dividing by zero.
  const largest = Math.max(1, ...STAGES.map((stage) => funnel[stage.key]));

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-[12rem_1fr]">
        <div className="flex items-baseline gap-3 rounded-lg bg-indigo-600 p-4 text-white sm:flex-col sm:justify-center sm:gap-1">
          <span className="text-4xl font-semibold sm:text-5xl">{funnel.total_applied}</span>
          <span className="text-sm text-indigo-100">Applied in total</span>
        </div>

        <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white dark:divide-slate-700 dark:border-slate-700 dark:bg-slate-900">
          {STAGES.map((stage) => (
            <li key={stage.key}>
              <Link
                href={`/opportunities?status=${stage.status}`}
                className="flex items-center gap-3 px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <span className="w-28 shrink-0 text-sm text-slate-600 dark:text-slate-400">
                  {stage.label}
                </span>
                <span className="h-3 flex-1 rounded-full bg-slate-100 dark:bg-slate-800">
                  <span
                    data-testid="funnel-bar"
                    className={`block h-full rounded-full ${stage.color}`}
                    style={{ width: `${(funnel[stage.key] / largest) * 100}%` }}
                  />
                </span>
                <span className="w-8 shrink-0 text-right text-lg font-semibold tabular-nums">
                  {funnel[stage.key]}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {funnel.closed_other > 0 && (
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          {funnel.closed_other} closed for other reasons (withdrawn, posting gone) are not counted
          above.
        </p>
      )}
    </div>
  );
}
