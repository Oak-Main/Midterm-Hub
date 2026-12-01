'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

type StateRow = readonly [code: string, name: string];

/**
 * The state selector, promoted to the top of the mobile page and kept as the
 * first actionable block on desktop. A native-feeling combobox: type to filter,
 * arrows to move, Enter to open the guide.
 *
 * No new dependency: the app already ships Radix, but a searchable list is
 * cheaper to hand-roll than to bolt onto Select, and it keeps focus behaviour
 * predictable on iOS.
 */
export function StateDesk({
  states,
  runoffCodes,
  label = 'Choose your state',
  hint = '51 guides',
}: {
  states: readonly StateRow[];
  runoffCodes: readonly string[];
  label?: string;
  hint?: string;
}) {
  const router = useRouter();
  const listId = useId();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const rootRef = useRef<HTMLDivElement>(null);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return states;
    return states.filter(([code, name]) => name.toLowerCase().includes(q) || code.toLowerCase() === q);
  }, [query, states]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [open]);

  const go = (code: string) => {
    setOpen(false);
    router.push(`/states/${code.toLowerCase()}/`);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      setOpen(false);
      return;
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!open) setOpen(true);
      const next = Math.min(Math.max(active + (event.key === 'ArrowDown' ? 1 : -1), 0), rows.length - 1);
      setActive(next);
      return;
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      const pick = rows[active] ?? rows[0];
      if (pick) go(pick[0]);
    }
  };

  return (
    <div className="desk">
      <div className="desk__label">
        <span className="label">{label}</span>
        <span className="desk__hint">{hint}</span>
      </div>

      <div className="select" data-open={open} ref={rootRef}>
        <span className="select__icon" aria-hidden="true">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" />
            <circle cx="12" cy="10" r="3" />
          </svg>
        </span>
        <input
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
          placeholder="Choose your state"
          aria-label="Choose your state"
          value={query}
          onChange={event => {
            setQuery(event.target.value);
            setOpen(true);
            setActive(-1);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
        />
        <span className="select__chev" aria-hidden="true">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </span>

        <div className="select__panel" hidden={!open}>
          <ul className="select__list" id={listId} role="listbox" aria-label="States">
            {rows.length === 0 ? <li className="select__opt select__opt--empty">No state matches that search</li> : null}
            {rows.map(([code, name], index) => (
              <li key={code} id={`${listId}-${index}`} role="option" aria-selected={index === active}>
                <button type="button" className="select__opt" onClick={() => go(code)}>
                  <span>
                    {name}
                    {runoffCodes.includes(code) ? ' · runoff' : ''}
                  </span>
                  <span className="code">{code}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
