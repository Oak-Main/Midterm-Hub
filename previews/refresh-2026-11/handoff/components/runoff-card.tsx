import type { CSSProperties } from 'react';
import Link from 'next/link';
import { SourceDisclosure } from './source-disclosure';
import { countdownLabel, nextApplicableAction, type RunoffSummary } from './runoff-summary';

const ACCENT: Record<RunoffSummary['accent'], string> = {
  ga: 'var(--ga)',
  ms: 'var(--ms)',
  la: 'var(--la)',
};

const weekday = (iso: string) =>
  new Intl.DateTimeFormat('en-US', { weekday: 'long', timeZone: 'UTC' }).format(new Date(`${iso}T12:00:00Z`));

const monthDay = (iso: string) =>
  new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(`${iso}T12:00:00Z`));

/**
 * The compact runoff summary: date, eligibility caveat, next applicable action,
 * official instructions. Both destinations sit side by side so neither is more
 * than one tap away from the card.
 */
export function RunoffCard({ record, today }: { record: RunoffSummary; today?: string }) {
  const action = nextApplicableAction(record, today);
  const style = { '--accent': ACCENT[record.accent] } as CSSProperties;

  return (
    <article className="runoff" style={style} data-jump={record.state.toLowerCase()}>
      <div className="runoff__top">
        <div>
          <Link className="runoff__state" href={record.guideHref}>
            {record.name}
          </Link>
          <p className="runoff__kicker">{record.kicker}</p>
        </div>
        <div className="runoff__date">
          <span className="dow">{weekday(record.date)}</span>
          <span className="d">{monthDay(record.date)}</span>
          {record.conditional ? <span className="chip chip--cond">If required</span> : null}
          <span className="cd">{countdownLabel(record.date, today)}</span>
        </div>
      </div>

      <p className="runoff__caveat">
        <strong>{record.status}</strong> {record.caveat}
      </p>

      {action ? (
        <div className="next">
          <span className="next__label">Next applicable action</span>
          <p>{action.body}</p>
        </div>
      ) : null}

      <div className="actions">
        <a className="btn btn--primary" href={record.officialHref} data-route="official" data-tap="1">
          {record.officialLabel}
          <svg className="arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M7 17 17 7M8 7h9v9" />
          </svg>
        </a>
        <Link className="btn btn--ghost" href={record.guideHref} data-tap="1">
          {record.name} guide
          <svg className="arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </Link>
      </div>

      <SourceDisclosure
        label={`Deadlines & ${record.citations.length} sources`}
        checkedLabel={record.checkedLabel}
        citations={record.citations}
      >
        <dl className="mini">
          {record.details.map(detail => (
            <div key={detail.term}>
              <dt>{detail.term}</dt>
              <dd>{detail.definition}</dd>
            </div>
          ))}
        </dl>
      </SourceDisclosure>
    </article>
  );
}
