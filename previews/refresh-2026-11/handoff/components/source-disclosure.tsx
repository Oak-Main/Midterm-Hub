import type { ReactNode } from 'react';
import type { Citation } from './runoff-summary';

/**
 * One disclosure per evidence set. The checked date stays outside the fold —
 * it is what readers need before they trust the row — while the full citation
 * list (id, publisher, URL, check date) opens on demand.
 */
export function SourceDisclosure({
  label,
  checkedLabel,
  citations,
  note,
  defaultOpen = false,
  children,
}: {
  label: string;
  checkedLabel: string;
  citations: Citation[];
  note?: string;
  defaultOpen?: boolean;
  children?: ReactNode;
}) {
  return (
    <details className="cite" open={defaultOpen}>
      <summary>
        {label}
        <span className="cite__stamp">checked {checkedLabel}</span>
      </summary>
      {note ? <p className="small muted" style={{ marginTop: 8 }}>{note}</p> : null}
      {children}
      <ul className="cite-list">
        {citations.map(citation => (
          <li key={citation.id}>
            <a href={citation.url} target="_blank" rel="noopener noreferrer">
              {citation.title}
            </a>
            <span className="id">
              {citation.id} · {citation.publisher} · {citation.checked}
            </span>
          </li>
        ))}
      </ul>
    </details>
  );
}
