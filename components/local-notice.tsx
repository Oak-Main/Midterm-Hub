"use client";

import { RefreshContent } from "@/components/refresh-content";
import { calendarDayStatus } from "@/lib/calendar";
import type { LocalNotice as Notice } from "@/lib/local-notices";
import { useLocalDate } from "@/lib/use-local-date";

/** builtOn covers visitors without scripts: a build made after the last day already shows the notice as over. */
export function LocalNotice({ notice, html, builtOn }: { notice: Notice; html: string; builtOn: string }) {
  const today = useLocalDate();
  const over = builtOn > notice.ends || calendarDayStatus(today, notice.ends).phase === "past";
  if (!over) return <RefreshContent html={html} />;
  return <section className="refresh-content mt-6" data-notice-over={notice.ends}>
    <p><strong>{notice.title}: over.</strong> {notice.after}</p>
    <details><summary>Read the past notice</summary><RefreshContent html={html} /></details>
  </section>;
}
