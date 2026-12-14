"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";

export type StateLookupRecord = {
  state: string;
  name: string;
  tag: string;
  closesEt: string[];
  unverifiedAreas: string[];
  authority: string;
  officialUrl: string;
  electionOfficeUrl: string;
  checkedAt: string;
};

type WebMcpSubmitEvent = SubmitEvent & {
  agentInvoked?: boolean;
  respondWith?: (response: Promise<unknown>) => void;
};

const webMcpFormAttrs: Record<string, string> = {
  toolname: "lookup_2026_us_midterm_election_results",
  tooldescription:
    "Look up verified November 3, 2026 U.S. midterm poll-closing times and official state election-authority results URLs by 2-letter state or DC code. Non-PII public reference lookup; returns authority links and schedules rather than live vote counts.",
};

const webMcpSelectAttrs: Record<string, string> = {
  toolparamdescription:
    "Two-letter lowercase U.S. state or District of Columbia postal code (for example: ca, fl, ga, la, ny, tx, dc).",
};

// Moves focus to a table row whose id is `${prefix}${code}`; without scripts the
// rows stay reachable by their #fragment links. Also supports explicit non-PII
// WebMCP agent invocation via SubmitEvent.agentInvoked + respondWith().
export function JumpToState({
  options,
  prefix,
  label,
  records = [],
}: {
  options: [code: string, name: string][];
  prefix: string;
  label: string;
  records?: StateLookupRecord[];
}) {
  const [selected, setSelected] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  function scrollToState(code: string) {
    if (!code) return;
    const row = document.getElementById(prefix + code.toLowerCase());
    if (!row) return;
    // Bring the scrolling table into view first, then the row inside it.
    row.closest(".table-wrap")?.scrollIntoView({ block: "start" });
    row.scrollIntoView({ block: "nearest" });
    row.focus({ preventScroll: true });
    history.replaceState(null, "", `#${row.id}`);
  }

  function buildLookupPayload(code: string) {
    const normalized = code.trim().toLowerCase();
    const record = records.find((item) => item.state.toLowerCase() === normalized);
    if (!record) {
      return {
        error: "Select a valid 2-letter U.S. state or DC postal code.",
        available_jurisdictions: options.length,
      };
    }
    const lower = record.state.toLowerCase();
    return {
      state: record.state,
      name: record.name,
      election_date: "2026-11-03",
      next_congress_convening: "2027-01-03T12:00:00-05:00",
      verification_tag: record.tag,
      poll_closing_times_et: record.closesEt,
      unverified_areas: record.unverifiedAreas,
      election_authority: record.authority,
      official_results_url: record.officialUrl,
      election_office_url: record.electionOfficeUrl,
      checked_at: record.checkedAt,
      state_results_page: `https://midtermwatch.com/results/${lower}/`,
      state_voting_guide: `https://midtermwatch.com/states/${lower}/`,
      disclaimer:
        "Midterm Watch does not publish live vote counts or call races. Follow official_results_url for official authority returns.",
    };
  }

  function jump(event: ChangeEvent<HTMLSelectElement>) {
    const code = event.target.value;
    setSelected(code);
    scrollToState(code);
    const match = options.find(([optCode]) => optCode.toLowerCase() === code.toLowerCase());
    if (match) setStatusMessage(`Jumped to ${match[1]} poll-closing and official results row.`);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const raw = String(formData.get("state") ?? selected ?? "").trim().toLowerCase();
    if (raw) {
      setSelected(raw);
      scrollToState(raw);
    }
    const payload = buildLookupPayload(raw);
    if ("name" in payload && payload.name) {
      setStatusMessage(`${payload.name}: ${payload.election_authority} (${payload.official_results_url})`);
    }
    const native = event.nativeEvent as WebMcpSubmitEvent;
    if (native.agentInvoked && typeof native.respondWith === "function") {
      native.respondWith(Promise.resolve(payload));
    }
  }

  return (
    <form className="controls" onSubmit={handleSubmit} {...webMcpFormAttrs}>
      <label htmlFor={`${prefix}jump`}>{label}</label>
      <select
        id={`${prefix}jump`}
        name="state"
        value={selected}
        onChange={jump}
        className="min-h-11 w-[min(100%,32rem)] border bg-card px-3"
        {...webMcpSelectAttrs}
      >
        <option value="" disabled>Choose a state</option>
        {[...options]
          .sort((a, b) => a[1].localeCompare(b[1]))
          .map(([code, name]) => (
            <option key={code} value={code.toLowerCase()}>
              {name}
            </option>
          ))}
      </select>
      <button
        type="submit"
        className="min-h-11 border border-border bg-card px-4 text-sm font-bold hover:bg-muted"
      >
        Go to state
      </button>
      <output aria-live="polite" className="sr-only">
        {statusMessage}
      </output>
    </form>
  );
}
