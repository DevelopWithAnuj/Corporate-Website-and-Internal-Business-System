import { cloneElement, Children } from 'react';

/**
 * Associates a visible label, hint, and validation message with one control.
 */
export default function FormField({ children, error, hint, id, label }) {
  const control = Children.only(children);
  const describedBy = [
    control.props['aria-describedby'],
    hint && `${id}-hint`,
    error && `${id}-error`,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="flex flex-col gap-1.5">
      <label className="font-medium text-neutral-900" htmlFor={id}>
        {label}
      </label>
      {cloneElement(control, {
        id,
        'aria-describedby': describedBy || undefined,
        'aria-invalid': error ? true : control.props['aria-invalid'],
      })}
      {hint && (
        <p id={`${id}-hint`} className="text-sm text-neutral-600">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="text-sm font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
