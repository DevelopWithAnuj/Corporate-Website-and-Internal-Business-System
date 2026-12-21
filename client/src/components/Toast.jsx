/**
 * A dismissible live message; the parent owns its lifetime.
 */
export default function Toast({ children, onDismiss, status = 'status' }) {
  const isError = status === 'alert';

  return (
    <div
      className="flex items-start justify-between gap-4 rounded-control border border-neutral-400 bg-white p-4 text-neutral-900"
      role={status}
      aria-live={isError ? 'assertive' : 'polite'}
    >
      <div>{children}</div>
      {onDismiss && (
        <button
          aria-label="Dismiss notification"
          className="min-h-11 min-w-11 rounded-control text-primary-700 hover:bg-primary-100"
          onClick={onDismiss}
          type="button"
        >
          <span aria-hidden="true">×</span>
        </button>
      )}
    </div>
  );
}
