/**
 * A native input with a visible, contrast-safe boundary.
 */
export default function Input({ className = '', ...props }) {
  return (
    <input
      className={`min-h-11 w-full rounded-control border border-neutral-400 bg-white px-3 text-neutral-900 placeholder:text-neutral-600 disabled:cursor-not-allowed disabled:bg-neutral-50 ${className}`}
      {...props}
    />
  );
}
