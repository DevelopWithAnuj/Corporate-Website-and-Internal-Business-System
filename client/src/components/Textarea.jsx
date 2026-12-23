/**
 * A native multiline input with a visible, contrast-safe boundary.
 */
export default function Textarea({ className = '', ...props }) {
  return (
    <textarea
      className={`min-h-28 w-full rounded-control border border-neutral-400 bg-white px-3 py-2 text-neutral-900 placeholder:text-neutral-600 disabled:cursor-not-allowed disabled:bg-neutral-50 ${className}`}
      {...props}
    />
  );
}
