class HomeController < ApplicationController
  # A posting not re-checked for this many days is worth a look (it may have filled or vanished).
  STALE_AFTER_DAYS = 14

  # Stages from Applied onward, in pipeline order.
  APPLIED_STAGES = %w[applied talking interviewing offer].freeze

  def index
    today = Date.current

    render inertia: "Home/Index", props: {
      # `today` comes from the server so "overdue" never depends on the browser's clock or time zone.
      today: today.iso8601,
      funnel: funnel,
      follow_ups_due: Opportunity.flagged_due.map(&:as_props),
      stale_postings: Opportunity.stale_postings(today - (STALE_AFTER_DAYS - 1)).map(&:as_props),
      recent_activity: Activity.recent.map(&:as_feed_props)
    }
  end

  private

  # Where the whole search stands. There is no status history, so "applied" means "applied or later":
  # the current stages from Applied onward, plus closed-as-rejected (you cannot be rejected without
  # applying). Other closed reasons are shown separately and left out of the total.
  def funnel
    by_status = Opportunity.active.group(:status).count
    rejected = Opportunity.active.where(status: "closed", closed_reason: "rejected").count
    closed = by_status.fetch("closed", 0)
    stages = APPLIED_STAGES.index_with { |status| by_status.fetch(status, 0) }

    {
      total_applied: stages.values.sum + rejected,
      **stages.symbolize_keys,
      rejected: rejected,
      closed_other: closed - rejected
    }
  end
end
