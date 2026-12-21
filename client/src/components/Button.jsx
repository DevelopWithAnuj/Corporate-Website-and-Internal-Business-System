const variants = {
  primary: 'border-transparent bg-primary-700 text-white hover:bg-primary-900',
  secondary:
    'border-primary-700 bg-white text-primary-700 hover:bg-primary-100',
  ghost:
    'border-transparent bg-transparent text-primary-700 hover:bg-primary-100',
  danger: 'border-transparent bg-danger text-white hover:bg-danger/90',
};

const sizes = {
  sm: 'px-3 text-sm',
  md: 'px-4 text-base',
  lg: 'px-6 text-lg',
};

/**
 * A token-based button or link with explicit loading and disabled states.
 */
export default function Button({
  children,
  className = '',
  disabled = false,
  href,
  loading = false,
  loadingLabel = 'Loading',
  size = 'md',
  type = 'button',
  variant = 'primary',
  ...props
}) {
  const classes = `inline-flex min-h-11 items-center justify-center gap-2 rounded-control border font-semibold transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary-700 disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]} ${sizes[size]} ${className}`;

  if (href) {
    return (
      <a
        className={classes}
        href={disabled || loading ? undefined : href}
        aria-disabled={disabled || loading || undefined}
        tabIndex={disabled || loading ? -1 : undefined}
        {...props}
      >
        {loading ? loadingLabel : children}
      </a>
    );
  }

  return (
    <button
      className={classes}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? loadingLabel : children}
    </button>
  );
}
