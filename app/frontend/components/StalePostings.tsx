import { Link } from "@inertiajs/react";
import { useState } from "react";

import { formatDate } from "../lib/dates";
import type { Opportunity } from "../types";
import Button from "./Button";
import EmptyState from "./EmptyState";
import StatusBadge from "./StatusBadge";

interface StalePostingsProps {
  opportunities: Opportunity[];
  // Full width: two columns on a large screen.
  wide?: boolean;
}

// Enough to act on without pushing the rest of the dashboard out of reach.
const PREVIEW_COUNT = 5;
// Even, so the two columns of the wide layout end level.
const WIDE_PREVIEW_COUNT = 6;

// Postings not re-checked for a while: they may have filled or disappeared.
export default function StalePostings({ opportunities, wide = false }: StalePostingsProps) {
  const [showAll, setShowAll] = useState(false);

  if (opportunities.length === 0) {
    return <EmptyState title="Postings are up to date" description="Nothing needs re-checking." />;
  }

  const previewCount = wide ? WIDE_PREVIEW_COUNT : PREVIEW_COUNT;
  const shown = showAll ? opportunities : opportunities.slice(0, previewCount);

  return (
    <>
      <ul
        className={
          wide
            ? "grid overflow-hidden rounded-lg border border-slate-200 bg-white lg:grid-cols-2 dark:border-slate-700 dark:bg-slate-900"
            : "divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white dark:divide-slate-700 dark:border-slate-700 dark:bg-slate-900"
        }
      >
        {shown.map((opportunity) => (
          <li
            key={opportunity.id}
            className={`flex flex-col items-start gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4 ${
              // Borders rather than `divide-y`, which would offset the second column.
              wide ? "-mb-px border-b border-slate-200 lg:odd:border-r dark:border-slate-700" : ""
            }`}
          >
            <div className="min-w-0">
              <Link
                href={`/opportunities/${opportunity.id}`}
                className="font-medium hover:underline"
              >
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
      {opportunities.length > previewCount && (
        <Button
          variant="secondary"
          className="mt-3 w-full"
          aria-expanded={showAll}
          onClick={() => setShowAll(!showAll)}
        >
          {showAll ? "Show fewer" : `Show all ${opportunities.length}`}
        </Button>
      )}
    </>
  );
}
