import { useEffect, useId, useRef, useState } from 'react';

/**
 * An accessible Products disclosure populated only from configured categories.
 */
export default function ProductsDisclosure({
  categories = [],
  mobile = false,
  onNavigate,
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const triggerRef = useRef(null);
  const panelId = useId();

  useEffect(() => {
    if (!open || mobile) return undefined;

    function handlePointerDown(event) {
      if (!containerRef.current?.contains(event.target)) setOpen(false);
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobile, open]);

  return (
    <div ref={containerRef} className={mobile ? 'w-full' : 'relative'}>
      <button
        ref={triggerRef}
        aria-controls={panelId}
        aria-expanded={open}
        className={
          mobile
            ? 'flex min-h-11 w-full items-center justify-between rounded-control px-3 text-left font-medium text-neutral-900 hover:bg-primary-100'
            : 'flex min-h-11 items-center gap-1 rounded-control px-2 text-sm font-medium text-neutral-900 hover:bg-primary-100'
        }
        onClick={() => setOpen((value) => !value)}
        type="button"
      >
        Products
        <span aria-hidden="true">{open ? '−' : '+'}</span>
      </button>
      <div
        id={panelId}
        className={
          mobile
            ? 'pl-4'
            : 'absolute left-0 top-full z-50 mt-1 min-w-56 rounded-card border border-neutral-200 bg-white p-2 shadow-lg'
        }
        hidden={!open}
      >
        {categories.length > 0 ? (
          <ul>
            {categories.map((category) => (
              <li key={category.href}>
                <a
                  className="flex min-h-11 items-center rounded-control px-3 text-neutral-900 hover:bg-primary-100"
                  href={category.href}
                  onClick={onNavigate}
                >
                  {category.name}
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-3 py-2 text-sm text-neutral-600">
            Product categories will appear here when available.
          </p>
        )}
      </div>
    </div>
  );
}
