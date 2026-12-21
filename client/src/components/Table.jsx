/* eslint-disable jsx-a11y/no-noninteractive-tabindex -- The named scroll region must be keyboard reachable for wide tables. */

/**
 * A semantic table in a keyboard-scrollable region for narrow screens.
 */
export default function Table({ caption, children, className = '' }) {
  return (
    <div
      className="overflow-x-auto rounded-card border border-neutral-400"
      role="region"
      aria-label={caption}
      tabIndex={0}
    >
      <table className={`w-full border-collapse text-left ${className}`}>
        <caption className="sr-only">{caption}</caption>
        {children}
      </table>
    </div>
  );
}
