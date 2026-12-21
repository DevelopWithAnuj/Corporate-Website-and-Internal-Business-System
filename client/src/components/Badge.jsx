const variants = {
  neutral: 'bg-neutral-200 text-neutral-900',
  info: 'bg-info/10 text-info',
  success: 'bg-success/10 text-success',
  warning: 'bg-warning/10 text-warning',
  danger: 'bg-danger/10 text-danger',
};

/**
 * A compact, text-labelled status marker.
 */
export default function Badge({
  children,
  className = '',
  variant = 'neutral',
}) {
  return (
    <span
      className={`inline-flex min-h-6 items-center rounded-full px-2.5 py-1 text-sm font-semibold ${variants[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
