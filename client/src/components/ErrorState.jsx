import Button from './Button.jsx';

/**
 * A safe, human-readable error state with an optional retry action.
 */
export default function ErrorState({
  description = 'Please try again.',
  onRetry,
  title = 'Something went wrong',
}) {
  return (
    <section
      className="rounded-card border border-danger bg-white p-8"
      role="alert"
    >
      <h2 className="text-xl font-semibold text-danger">{title}</h2>
      <p className="mt-2 text-neutral-900">{description}</p>
      {onRetry && (
        <Button className="mt-5" onClick={onRetry} variant="secondary">
          Try again
        </Button>
      )}
    </section>
  );
}
