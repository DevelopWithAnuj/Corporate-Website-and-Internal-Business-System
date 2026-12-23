import { useId } from 'react';
import useDialogFocus from '../hooks/useDialogFocus.js';

/**
 * A modal dialog that manages focus, Escape, and background scroll.
 */
export default function Modal({ children, onClose, open, title }) {
  const dialogRef = useDialogFocus(open, onClose);
  const titleId = useId();

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div aria-hidden="true" className="absolute inset-0 bg-primary-900/60" />
      <section
        ref={dialogRef}
        aria-labelledby={titleId}
        aria-modal="true"
        className="relative z-10 max-h-[calc(100vh-2rem)] w-full max-w-lg overflow-y-auto rounded-card bg-white p-6 shadow-xl"
        role="dialog"
        tabIndex={-1}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 id={titleId} className="text-2xl font-semibold text-primary-900">
            {title}
          </h2>
          <button
            aria-label="Close dialog"
            className="min-h-11 min-w-11 rounded-control text-primary-700 hover:bg-primary-100"
            onClick={onClose}
            type="button"
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>
        {children}
      </section>
    </div>
  );
}
