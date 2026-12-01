import type { ReactNode } from 'react';

/**
 * November 3 material keeps its place, but loses its claim on the present:
 * recessed surface, dashed archive tag, explicit updated stamp.
 */
export function ArchiveBand({
  tag,
  title,
  intro,
  updatedLabel,
  stats,
  children,
}: {
  tag: string;
  title: string;
  intro: string;
  updatedLabel: string;
  stats: { value: number; label: string }[];
  children?: ReactNode;
}) {
  return (
    <section className="section archive" aria-labelledby="archive-heading">
      <div className="wrap">
        <div className="section__head">
          <div>
            <span className="archive__tag">{tag}</span>
            <h2 id="archive-heading">{title}</h2>
            <p>{intro}</p>
          </div>
          <span className="archive__stamp">{updatedLabel}</span>
        </div>

        <div className="archive__grid">
          <div className="archive__card">
            <div className="stats">
              {stats.map(stat => (
                <div key={stat.label}>
                  <strong data-count={stat.value}>{stat.value}</strong>
                  <span>{stat.label}</span>
                </div>
              ))}
            </div>
          </div>
          {children}
        </div>
      </div>
    </section>
  );
}
