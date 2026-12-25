import { Link, router, usePage } from "@inertiajs/react";
import type { ReactNode } from "react";

import type { SharedProps } from "../types";
import Button from "./Button";
import LogoMark from "./LogoMark";
import ThemeToggle from "./ThemeToggle";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard" },
  { href: "/opportunities", label: "Opportunities" },
  { href: "/board", label: "Board" },
  { href: "/settings", label: "Settings" },
] as const;

function isActive(currentPath: string, href: string): boolean {
  return href === "/" ? currentPath === "/" : currentPath.startsWith(href);
}

interface LayoutProps {
  children: ReactNode;
  // Let the content use more of a wide screen (the board has eight columns).
  wide?: boolean;
}

export default function Layout({ children, wide = false }: LayoutProps) {
  // Shared props come from `inertia_share` in ApplicationController, so every
  // page gets them without each controller passing them.
  const { url, props } = usePage<SharedProps>();
  const { auth, flash } = props;
  // `url` can include a query string ("/opportunities?status=talking").
  const path = url.split("?")[0] ?? url;

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
        <nav
          aria-label="Main"
          className={`mx-auto flex flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 sm:px-6 ${wide ? "max-w-[110rem]" : "max-w-6xl"}`}
        >
          <Link href="/" className="flex items-center gap-2 text-lg font-semibold">
            <LogoMark />
            JobTrack
          </Link>
          <ul className="order-last flex w-full gap-3 sm:gap-4 sm:order-none sm:w-auto sm:flex-1">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(path, item.href) ? "page" : undefined}
                  className={
                    isActive(path, item.href)
                      ? "font-medium text-slate-900 dark:text-slate-100"
                      : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
                  }
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="ml-auto flex items-center gap-2 text-sm text-slate-600 sm:gap-3 dark:text-slate-400">
            <ThemeToggle className="max-sm:px-2.5" />
            {auth.user && (
              <>
                <span className="hidden lg:inline">{auth.user.email_address}</span>
                <Button
                  variant="secondary"
                  className="max-sm:px-2.5"
                  onClick={() => router.delete("/session")}
                >
                  Sign out
                </Button>
              </>
            )}
          </div>
        </nav>
      </header>

      <main
        className={`mx-auto px-4 py-6 sm:px-6 sm:py-8 ${wide ? "max-w-[110rem]" : "max-w-6xl"}`}
      >
        {flash.notice && (
          <p
            role="status"
            className="mb-4 rounded bg-emerald-50 dark:bg-emerald-950 px-4 py-2 text-sm text-emerald-800 dark:text-emerald-200"
          >
            {flash.notice}
          </p>
        )}
        {flash.alert && (
          <p
            role="alert"
            className="mb-4 rounded bg-red-50 dark:bg-red-950 px-4 py-2 text-sm text-red-800 dark:text-red-200"
          >
            {flash.alert}
          </p>
        )}
        {children}
      </main>
    </div>
  );
}
