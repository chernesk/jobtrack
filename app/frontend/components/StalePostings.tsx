import { Link } from "@inertiajs/react";

import { formatDate } from "../lib/dates";
import type { Opportunity } from "../types";
import EmptyState from "./EmptyState";
import StatusBadge from "./StatusBadge";

interface StalePostingsProps {
  opportunities: Opportunity[];
}

// Postings not re-checked for a while: they may have filled or disappeared.
export default function StalePostings({ opportunities }: StalePostingsProps) {
  if (opportunities.length === 0) {
    return <EmptyState title="Postings are up to date" description="Nothing needs re-checking." />;
  }

  return (
    <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white dark:divide-slate-700 dark:border-slate-700 dark:bg-slate-900">
      {opportunities.map((opportunity) => (
        <li
          key={opportunity.id}
          className="flex flex-col items-start gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
        >
          <div className="min-w-0">
            <Link href={`/opportunities/${opportunity.id}`} className="font-medium hover:underline">
              {opportunity.company}
            </Link>
            <p className="text-sm text-slate-600 dark:text-slate-400">{opportunity.role}</p>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <StatusBadge status={opportunity.status} />
            <span className="text-sm text-slate-500 dark:text-slate-400">
              {opportunity.last_verified_on
                ? `Last checked ${formatDate(opportunity.last_verified_on)}`
                : "Never checked"}
            </span>
          </div>
        </li>
      ))}
    </ul>
  );
}
