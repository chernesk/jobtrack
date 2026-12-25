import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { AnchorHTMLAttributes } from "react";
import { vi } from "vitest";

import type { Funnel, HomeIndexProps, Opportunity, Status } from "../../types";
import Index from "./Index";

vi.mock("@inertiajs/react", () => ({
  Link: (props: AnchorHTMLAttributes<HTMLAnchorElement>) => <a {...props} />,
  router: { delete: vi.fn() },
  usePage: () => ({
    url: "/",
    props: { auth: { user: { email_address: "demo@example.com" } }, flash: {} },
  }),
}));

function opportunity(
  id: number,
  company: string,
  status: Status,
  overrides: Partial<Opportunity> = {},
): Opportunity {
  return {
    id,
    company,
    role: "Rails Engineer",
    kind: null,
    source: null,
    status,
    pay_min: null,
    pay_max: null,
    pay_unit: null,
    url: null,
    contacted_on: null,
    follow_up_on: null,
    notes: null,
    position: id,
    closed_reason: null,
    archived_at: null,
    external_id: null,
    last_verified_on: null,
    resume_version: null,
    contact_name: null,
    application_channel: null,
    ...overrides,
  };
}

const EMPTY_FUNNEL: Funnel = {
  total_applied: 0,
  applied: 0,
  talking: 0,
  interviewing: 0,
  offer: 0,
  rejected: 0,
  closed_other: 0,
};

function props(overrides: Partial<HomeIndexProps> = {}): HomeIndexProps {
  return {
    today: "2026-11-15",
    funnel: EMPTY_FUNNEL,
    follow_ups_due: [],
    stale_postings: [],
    recent_activity: [],
    ...overrides,
  };
}

describe("Home/Index (dashboard)", () => {
  it("puts the work above the history", () => {
    // Every section has content, so no empty-state titles join the headings.
    render(
      <Index
        {...props({
          follow_ups_due: [
            opportunity(1, "Wayne Textiles", "talking", { follow_up_on: "2026-11-13" }),
          ],
          stale_postings: [opportunity(2, "Initech", "recommended")],
          recent_activity: [
            {
              id: 1,
              kind: "note",
              occurred_on: "2026-11-12",
              body: "Noted",
              opportunity: { id: 3, company: "Stark Robotics" },
            },
          ],
        })}
      />,
    );

    const headings = screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);
    expect(headings).toEqual([
      "Search at a glance",
      "Follow-ups due",
      "Postings to re-check",
      "Recent activity",
    ]);
  });

  describe("search at a glance", () => {
    const funnel: Funnel = {
      total_applied: 12,
      applied: 5,
      talking: 2,
      interviewing: 1,
      offer: 1,
      rejected: 3,
      closed_other: 4,
    };

    it("shows the total applied, then each stage, so you can see how far they got", () => {
      render(<Index {...props({ funnel })} />);

      const section = screen.getByRole("region", { name: "Search at a glance" });
      expect(within(section).getByText("Applied in total")).toBeInTheDocument();
      expect(within(section).getByText("12")).toBeInTheDocument();

      expect(within(section).getByRole("link", { name: /Awaiting reply/ })).toHaveTextContent("5");
      expect(within(section).getByRole("link", { name: /Talking/ })).toHaveTextContent("2");
      expect(within(section).getByRole("link", { name: /Interviewing/ })).toHaveTextContent("1");
      expect(within(section).getByRole("link", { name: /Offer/ })).toHaveTextContent("1");
      expect(within(section).getByRole("link", { name: /Rejected/ })).toHaveTextContent("3");
    });

    it("links each stage to the list filtered to it", () => {
      render(<Index {...props({ funnel })} />);

      expect(screen.getByRole("link", { name: /Awaiting reply/ })).toHaveAttribute(
        "href",
        "/opportunities?status=applied",
      );
      expect(screen.getByRole("link", { name: /Interviewing/ })).toHaveAttribute(
        "href",
        "/opportunities?status=interviewing",
      );
      expect(screen.getByRole("link", { name: /Rejected/ })).toHaveAttribute(
        "href",
        "/opportunities?status=closed",
      );
    });

    it("mentions closed-for-other-reasons apart from the total", () => {
      render(<Index {...props({ funnel })} />);

      expect(screen.getByText(/4 closed for other reasons/)).toBeInTheDocument();
    });

    it("leaves out that note when nothing was closed for other reasons", () => {
      render(<Index {...props()} />);

      expect(screen.queryByText(/closed for other reasons/)).not.toBeInTheDocument();
    });

    it("no longer shows tiles for the early stages or Closed", () => {
      render(<Index {...props()} />);

      expect(screen.queryByRole("link", { name: /Not contacted/ })).not.toBeInTheDocument();
      expect(screen.queryByRole("link", { name: /Recommended/ })).not.toBeInTheDocument();
      expect(screen.queryByRole("link", { name: /^0 Closed/ })).not.toBeInTheDocument();
    });
  });

  describe("funnel bars", () => {
    const funnel: Funnel = {
      total_applied: 12,
      applied: 8,
      talking: 2,
      interviewing: 1,
      offer: 0,
      rejected: 1,
      closed_other: 0,
    };

    const bar = (name: RegExp) =>
      within(screen.getByRole("link", { name })).getByTestId("funnel-bar");

    it("sizes each bar against the largest stage", () => {
      render(<Index {...props({ funnel })} />);

      expect(bar(/Awaiting reply/)).toHaveStyle({ width: "100%" });
      expect(bar(/Talking/)).toHaveStyle({ width: "25%" });
      expect(bar(/Offer/)).toHaveStyle({ width: "0%" });
    });

    it("draws empty bars when nothing has been applied to", () => {
      render(<Index {...props()} />);

      expect(bar(/Awaiting reply/)).toHaveStyle({ width: "0%" });
    });

    it("colors each bar to match its status badge", () => {
      render(<Index {...props({ funnel })} />);

      expect(bar(/Awaiting reply/)).toHaveClass("bg-cyan-500");
      expect(bar(/Talking/)).toHaveClass("bg-indigo-500");
      expect(bar(/Interviewing/)).toHaveClass("bg-amber-500");
      expect(bar(/Offer/)).toHaveClass("bg-emerald-500");
      expect(bar(/Rejected/)).toHaveClass("bg-slate-400");
    });

    it("picks out the total in the logo's indigo", () => {
      render(<Index {...props({ funnel })} />);

      expect(screen.getByText("Applied in total").parentElement).toHaveClass("bg-indigo-600");
    });
  });

  describe("on a phone", () => {
    const due = opportunity(1, "Wayne Textiles", "talking", { follow_up_on: "2026-11-13" });
    const stale = opportunity(2, "Initech", "recommended");

    it("shows follow-ups, then the funnel, then the longer lists", () => {
      render(<Index {...props()} />);

      const region = (name: string) => screen.getByRole("region", { name });
      expect(region("Follow-ups due")).toHaveClass("order-1", "sm:order-none");
      expect(region("Search at a glance")).toHaveClass("order-2", "sm:order-none");
      expect(region("Postings to re-check")).toHaveClass("order-3", "sm:order-none");
      expect(region("Recent activity")).toHaveClass("order-4", "sm:order-none");
      // Below `sm` the pair's wrapper steps aside, so each section can be ordered.
      expect(region("Follow-ups due").parentElement).toHaveClass("contents", "sm:grid");
    });

    it("stacks the badge and date under the company and role", () => {
      render(<Index {...props({ follow_ups_due: [due], stale_postings: [stale] })} />);

      for (const item of screen.getAllByRole("listitem").filter((li) => li.closest("section"))) {
        if (!item.textContent?.match(/Wayne|Initech/)) continue;
        expect(item).toHaveClass("flex-col", "sm:flex-row");
      }
    });
  });

  it("edges overdue follow-ups in amber, but not ones due today", () => {
    render(
      <Index
        {...props({
          follow_ups_due: [
            opportunity(1, "Wayne Textiles", "talking", { follow_up_on: "2026-11-13" }),
            opportunity(2, "Hooli Maps", "contacted", { follow_up_on: "2026-11-15" }),
          ],
        })}
      />,
    );

    const section = screen.getByRole("region", { name: "Follow-ups due" });
    const [overdue, dueToday] = within(section).getAllByRole("listitem");
    expect(overdue).toHaveClass("border-l-amber-500");
    expect(dueToday).not.toHaveClass("border-l-amber-500");
  });

  describe("follow-ups due", () => {
    it("lists them, saying how overdue each is", () => {
      render(
        <Index
          {...props({
            follow_ups_due: [
              opportunity(1, "Wayne Textiles", "talking", { follow_up_on: "2026-11-13" }),
              opportunity(2, "Hooli Maps", "contacted", { follow_up_on: "2026-11-15" }),
            ],
          })}
        />,
      );

      const section = screen.getByRole("region", { name: "Follow-ups due" });
      const items = within(section).getAllByRole("listitem");
      expect(items.map((item) => item.textContent)).toEqual([
        expect.stringContaining("2 days overdue"),
        expect.stringContaining("Due today"),
      ]);
      expect(within(section).getByRole("link", { name: "Wayne Textiles" })).toHaveAttribute(
        "href",
        "/opportunities/1",
      );
    });

    it("says so when there is nothing to follow up on", () => {
      render(<Index {...props()} />);

      expect(screen.getByText("Nothing to follow up on")).toBeInTheDocument();
    });
  });

  describe("postings to re-check", () => {
    it("lists stale postings, saying when each was last checked", () => {
      render(
        <Index
          {...props({
            stale_postings: [
              opportunity(7, "Initech", "recommended", { last_verified_on: "2026-10-01" }),
              opportunity(8, "Globex", "contacted", { last_verified_on: null }),
            ],
          })}
        />,
      );

      const section = screen.getByRole("region", { name: "Postings to re-check" });
      expect(within(section).getByRole("link", { name: "Initech" })).toHaveAttribute(
        "href",
        "/opportunities/7",
      );
      expect(within(section).getByText(/Last checked Oct 1, 2026/)).toBeInTheDocument();
      expect(within(section).getByText(/Never checked/)).toBeInTheDocument();
    });

    const many = (count: number) =>
      Array.from({ length: count }, (_, i) =>
        opportunity(i + 1, `Company ${i + 1}`, "recommended"),
      );

    const oneDue = [opportunity(100, "Due Co", "applied", { follow_up_on: "2026-11-15" })];

    const rows = () =>
      within(screen.getByRole("region", { name: "Postings to re-check" })).queryAllByRole(
        "listitem",
      );

    it("shows the first five, with a button to show the rest and hide them again", async () => {
      render(<Index {...props({ follow_ups_due: oneDue, stale_postings: many(8) })} />);
      expect(rows()).toHaveLength(5);

      const button = screen.getByRole("button", { name: "Show all 8" });
      expect(button).toHaveAttribute("aria-expanded", "false");
      await userEvent.click(button);
      expect(rows()).toHaveLength(8);
      expect(button).toHaveAttribute("aria-expanded", "true");

      await userEvent.click(screen.getByRole("button", { name: "Show fewer" }));
      expect(rows()).toHaveLength(5);
    });

    it("has no button when five or fewer are stale", () => {
      render(<Index {...props({ follow_ups_due: oneDue, stale_postings: many(5) })} />);

      expect(rows()).toHaveLength(5);
      expect(screen.queryByRole("button", { name: /Show/ })).not.toBeInTheDocument();
    });

    it("says so when every posting is up to date", () => {
      render(<Index {...props()} />);

      expect(screen.getByText("Postings are up to date")).toBeInTheDocument();
    });
  });

  describe("when nothing is due", () => {
    const stale = Array.from({ length: 9 }, (_, i) =>
      opportunity(i + 1, `Company ${i + 1}`, "recommended"),
    );
    const region = (name: string) => screen.getByRole("region", { name });

    it("shrinks follow-ups to a single line", () => {
      render(<Index {...props({ stale_postings: stale })} />);

      const followUps = region("Follow-ups due");
      expect(followUps).toHaveClass("flex");
      expect(within(followUps).getByText("Nothing to follow up on")).toBeInTheDocument();
      expect(screen.queryByText("You're all caught up.")).not.toBeInTheDocument();
    });

    it("gives the postings the full width, in two columns with six showing", () => {
      render(<Index {...props({ stale_postings: stale })} />);

      const postings = region("Postings to re-check");
      expect(postings.parentElement).not.toHaveClass("lg:grid-cols-2");
      expect(within(postings).getByRole("list")).toHaveClass("lg:grid-cols-2");
      expect(within(postings).getAllByRole("listitem")).toHaveLength(6);
      expect(within(postings).getByRole("button", { name: "Show all 9" })).toBeInTheDocument();
    });

    it("keeps them side by side when something is due", () => {
      const due = opportunity(100, "Due Co", "applied", { follow_up_on: "2026-11-15" });
      render(<Index {...props({ follow_ups_due: [due], stale_postings: stale })} />);

      const postings = region("Postings to re-check");
      expect(postings.parentElement).toHaveClass("lg:grid-cols-2");
      expect(within(postings).getByRole("list")).not.toHaveClass("lg:grid-cols-2");
      expect(within(postings).getAllByRole("listitem")).toHaveLength(5);
    });
  });

  describe("recent activity", () => {
    it("shows one line per entry: what, where and when, without the body", () => {
      render(
        <Index
          {...props({
            recent_activity: [
              {
                id: 9,
                kind: "call",
                occurred_on: "2026-11-12",
                body: "Phone screen went well",
                opportunity: { id: 3, company: "Stark Robotics" },
              },
            ],
          })}
        />,
      );

      const section = screen.getByRole("region", { name: "Recent activity" });
      expect(within(section).getByText("Call")).toBeInTheDocument();
      expect(within(section).getByText("Nov 12, 2026")).toBeInTheDocument();
      expect(within(section).getByRole("link", { name: "Stark Robotics" })).toHaveAttribute(
        "href",
        "/opportunities/3",
      );
      // The body lives on the opportunity's timeline, not on the dashboard.
      expect(within(section).queryByText("Phone screen went well")).not.toBeInTheDocument();
    });

    it("shows an empty state when there is no activity", () => {
      render(<Index {...props()} />);

      expect(screen.getByText("No activity yet")).toBeInTheDocument();
    });
  });
});
