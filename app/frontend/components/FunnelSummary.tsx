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
}

// Applied onward, in pipeline order. "Applied" reads as "Awaiting reply" here so it is not
// confused with the "Applied in total" figure above it.
const STAGES: Stage[] = [
  { key: "applied", label: "Awaiting reply", status: "applied" },
  { key: "talking", label: "Talking", status: "talking" },
  { key: "interviewing", label: "Interviewing", status: "interviewing" },
  { key: "offer", label: "Offer", status: "offer" },
  { key: "rejected", label: "Rejected", status: "closed" },
];

const TILE =
  "block rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900";

// The whole search at a glance: how many applications, and how far each one got.
export default function FunnelSummary({ funnel }: FunnelSummaryProps) {
  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-[auto_1fr]">
        <div className={TILE}>
          <span className="block text-3xl font-semibold">{funnel.total_applied}</span>
          <span className="text-sm text-slate-600 dark:text-slate-400">Applied in total</span>
        </div>

        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {STAGES.map((stage) => (
            <li key={stage.key}>
              <Link
                href={`/opportunities?status=${stage.status}`}
                className={`${TILE} hover:border-slate-400 dark:hover:border-slate-500`}
              >
                <span className="block text-2xl font-semibold">{funnel[stage.key]}</span>
                <span className="text-sm text-slate-600 dark:text-slate-400">{stage.label}</span>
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
