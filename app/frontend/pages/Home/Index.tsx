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

  return (
    <Layout>
      <h1 className="text-2xl font-semibold">Dashboard</h1>

      <div className="mt-6 space-y-8">
        <section aria-labelledby="funnel-heading">
          <h2 id="funnel-heading" className="mb-3 text-base font-semibold">
            Search at a glance
          </h2>
          <FunnelSummary funnel={funnel} />
        </section>

        <div className="grid gap-8 lg:grid-cols-2">
          <section aria-labelledby="follow-ups-heading">
            <h2 id="follow-ups-heading" className="mb-3 text-base font-semibold">
              Follow-ups due
            </h2>
            <FollowUpsDue opportunities={follow_ups_due} today={today} />
          </section>

          <section aria-labelledby="stale-heading">
            <h2 id="stale-heading" className="mb-3 text-base font-semibold">
              Postings to re-check
            </h2>
            <StalePostings opportunities={stale_postings} />
          </section>
        </div>

        <section aria-labelledby="recent-heading">
          <h2 id="recent-heading" className="mb-3 text-base font-semibold">
            Recent activity
          </h2>
          <RecentActivity activities={recent_activity} />
        </section>
      </div>
    </Layout>
  );
}
