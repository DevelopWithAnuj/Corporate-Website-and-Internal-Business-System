/**
 * A non-interactive content grouping.
 */
export default function Card({ children, className = '', ...props }) {
  return (
    <article
      className={`rounded-card border border-neutral-200 bg-white p-5 ${className}`}
      {...props}
    >
      {children}
    </article>
  );
}
