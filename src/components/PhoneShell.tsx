"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";

function Clock() {
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    const update = () =>
      setTime(
        new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
      );
    update();
    const t = setInterval(update, 10_000);
    return () => clearInterval(t);
  }, []);
  return <span>{time ?? " "}</span>;
}

/**
 * The iPhone-style frame: status bar on top, home indicator on the bottom.
 * Fullscreen on phones; centered 430px "device" on larger screens.
 *
 * Inside an app, pass `title` to render a top nav bar with a labeled Home
 * button so leaving the app is obvious (the thin bottom bar alone isn't).
 */
export default function PhoneShell({
  children,
  showHomeIndicator = true,
  title,
}: {
  children: ReactNode;
  showHomeIndicator?: boolean;
  /** App name; when set, shows a top bar with a Home button. */
  title?: string;
}) {
  return (
    <div className="flex min-h-dvh justify-center bg-neutral-950 sm:items-center sm:py-6">
      <div className="relative flex min-h-dvh w-full max-w-[430px] flex-col overflow-hidden bg-black sm:min-h-0 sm:h-[860px] sm:rounded-[3rem] sm:border-8 sm:border-neutral-800 sm:shadow-2xl">
        <div className="pt-safe flex items-center justify-between px-8 pb-1 pt-3 text-sm font-semibold">
          <Clock />
          <span className="tracking-tight">●●●●</span>
        </div>

        {title && (
          <div className="flex items-center justify-between border-b border-neutral-800/80 bg-neutral-950/80 px-3 py-2 backdrop-blur">
            <Link
              href="/"
              className="flex items-center gap-1 rounded-full bg-neutral-800 py-1.5 pl-2 pr-3.5 text-sm font-semibold text-white active:bg-neutral-700"
            >
              <HomeIcon />
              Home
            </Link>
            <span className="pointer-events-none absolute left-1/2 -translate-x-1/2 text-sm font-semibold text-neutral-300">
              {title}
            </span>
            <span className="w-[74px]" aria-hidden />
          </div>
        )}

        <div className="flex flex-1 flex-col overflow-y-auto">{children}</div>

        {showHomeIndicator && (
          <div className="pb-safe flex justify-center pb-2 pt-1">
            <Link
              href="/"
              aria-label="Home"
              className="block h-1.5 w-32 rounded-full bg-neutral-600 active:bg-neutral-400"
            />
          </div>
        )}
      </div>
    </div>
  );
}

function HomeIcon() {
  return (
    <svg
      width={16}
      height={16}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m3 10.5 9-7 9 7" />
      <path d="M5 9v11h14V9" />
    </svg>
  );
}
