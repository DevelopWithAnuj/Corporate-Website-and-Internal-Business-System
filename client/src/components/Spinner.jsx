/**
 * A reduced-motion-aware progress indicator with an accessible label.
 */
export default function Spinner({ label = 'Loading' }) {
  return (
    <span className="inline-flex items-center gap-2" role="status">
      <span
        aria-hidden="true"
        className="size-5 animate-spin rounded-full border-2 border-current border-r-transparent motion-reduce:animate-none"
      />
      <span>{label}</span>
    </span>
  );
}
