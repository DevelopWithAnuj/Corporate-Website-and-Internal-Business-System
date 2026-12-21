/**
 * A loading placeholder that is announced once rather than per shape.
 */
export default function Skeleton({ label = 'Loading content', lines = 3 }) {
  return (
    <div className="flex flex-col gap-3" role="status" aria-label={label}>
      {Array.from({ length: lines }, (_, index) => (
        <span
          key={index}
          aria-hidden="true"
          className="h-4 animate-pulse rounded bg-neutral-200 motion-reduce:animate-none"
        />
      ))}
    </div>
  );
}
