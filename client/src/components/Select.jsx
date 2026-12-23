/**
 * A native select with a visible, contrast-safe boundary.
 */
export default function Select({ className = '', children, ...props }) {
  return (
    <select
      className={`min-h-11 w-full rounded-control border border-neutral-400 bg-white px-3 text-neutral-900 disabled:cursor-not-allowed disabled:bg-neutral-50 ${className}`}
      {...props}
    >
      {children}
    </select>
  );
}
