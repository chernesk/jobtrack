import FollowUpsDue from "../../components/FollowUpsDue";
import FunnelSummary from "../../components/FunnelSummary";
import Layout from "../../components/Layout";
import RecentActivity from "../../components/RecentActivity";
import StalePostings from "../../components/StalePostings";
import { useAutoRefresh } from "../../hooks/useAutoRefresh";
import type { HomeIndexProps } from "../../types";

export default function Index({
  today,
  funnel,
  follow_ups_due,
  stale_postings,
  recent_activity,
}: HomeIndexProps) {
  useAutoRefresh();
  // With nothing due, follow-ups is one line and the postings get the whole width.
  const anyDue = follow_ups_due.length > 0;

  return (
    <Layout>
      <h1 className="text-2xl font-semibold">Dashboard</h1>

      {/* On a phone, follow-ups come first: they are what you act on while out. */}
      <div className="mt-6 flex flex-col gap-8">
        <section aria-labelledby="funnel-heading" className="order-2 sm:order-none">
          <h2 id="funnel-heading" className="mb-3 text-base font-semibold">
            Search at a glance
          </h2>
          <FunnelSummary funnel={funnel} />
        </section>

        <div className={`contents gap-8 sm:grid ${anyDue ? "lg:grid-cols-2" : ""}`}>
          <section
            aria-labelledby="follow-ups-heading"
            className={`order-1 sm:order-none ${anyDue ? "" : "flex flex-wrap items-baseline gap-x-3"}`}
          >
            <h2
              id="follow-ups-heading"
              className={`text-base font-semibold ${anyDue ? "mb-3" : ""}`}
            >
              Follow-ups due
            </h2>
            <FollowUpsDue opportunities={follow_ups_due} today={today} />
          </section>

          <section aria-labelledby="stale-heading" className="order-3 sm:order-none">
            <h2 id="stale-heading" className="mb-3 text-base font-semibold">
              Postings to re-check
            </h2>
            <StalePostings opportunities={stale_postings} wide={!anyDue} />
          </section>
        </div>

        <section aria-labelledby="recent-heading" className="order-4 sm:order-none">
          <h2 id="recent-heading" className="mb-3 text-base font-semibold">
            Recent activity
          </h2>
          <RecentActivity activities={recent_activity} />
        </section>
      </div>
    </Layout>
  );
}
