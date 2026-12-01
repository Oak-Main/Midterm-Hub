import Link from 'next/link';

/**
 * The checked date is page furniture, not a footnote. It sits above the
 * masthead, sticks with the reader, and never competes with the headline.
 */
export function EditionStamp({
  desk,
  checked,
  linkHref,
  linkLabel,
}: {
  desk: string;
  checked: string;
  linkHref: string;
  linkLabel: string;
}) {
  return (
    <div className="edition">
      <div className="wrap edition__in">
        <span className="edition__live">
          <span className="dot" aria-hidden="true" />
          {desk}
        </span>
        <span className="edition__checked">Checked {checked}</span>
        <Link className="edition__link" href={linkHref}>
          {linkLabel}
        </Link>
      </div>
    </div>
  );
}
