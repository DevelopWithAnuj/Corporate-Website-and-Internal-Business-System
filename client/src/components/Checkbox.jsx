/**
 * A labelled native checkbox.
 */
export default function Checkbox({ children, className = '', ...props }) {
  return (
    <label className={`inline-flex min-h-11 items-center gap-3 ${className}`}>
      <input
        className="size-5 shrink-0 accent-primary-700"
        type="checkbox"
        {...props}
      />
      <span>{children}</span>
    </label>
  );
}
