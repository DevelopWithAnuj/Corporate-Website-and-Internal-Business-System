/**
 * A native input with a visible, contrast-safe boundary.
 */
export default function Input({ className = '', leadingIcon, ...props }) {
  const input = (
    <input
      className={`min-h-12 w-full rounded-control border border-neutral-300 bg-white/90 px-4 text-neutral-900 shadow-sm transition duration-200 placeholder:text-neutral-500 hover:border-primary-700/60 focus-visible:border-primary-700 focus-visible:ring-4 focus-visible:ring-primary-700/15 disabled:cursor-not-allowed disabled:bg-neutral-50 disabled:text-neutral-500 ${leadingIcon ? 'pl-11' : ''} ${className}`}
      {...props}
    />
  );

  if (!leadingIcon) return input;

  return (
    <div className="relative">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-neutral-600"
      >
        {leadingIcon}
      </span>
      {input}
    </div>
  );
}
