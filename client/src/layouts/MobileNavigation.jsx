import { useId } from 'react';
import { createPortal } from 'react-dom';
import ProductsDisclosure from '../components/ProductsDisclosure.jsx';
import useDialogFocus from '../hooks/useDialogFocus.js';

function isCurrentPath(pathname, href) {
  return href === '/'
    ? pathname === '/'
    : pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Full-height mobile navigation dialog with a pinned contact action.
 */
export default function MobileNavigation({
  categories,
  companyName,
  links,
  onClose,
  open,
}) {
  const dialogRef = useDialogFocus(open, onClose);
  const titleId = useId();
  const pathname = window.location.pathname;

  return createPortal(
    <div id="mobile-navigation" className="fixed inset-0 z-50" hidden={!open}>
      <div aria-hidden="true" className="absolute inset-0 bg-primary-900/60" />
      <aside
        ref={dialogRef}
        aria-labelledby={titleId}
        aria-modal="true"
        className="absolute inset-y-0 right-0 flex w-full flex-col overflow-hidden bg-white shadow-xl sm:max-w-sm"
        role="dialog"
        tabIndex={-1}
      >
        <div className="flex min-h-16 items-center justify-between gap-3 border-b border-neutral-200 px-4">
          <div className="flex min-w-0 items-center gap-3">
            <img
              alt=""
              className="size-9 shrink-0"
              height="36"
              src="/favicons/android-chrome-192x192.png"
              width="36"
            />
            <h2 id={titleId} className="font-heading text-lg font-semibold">
              {companyName}
            </h2>
          </div>
          <button
            aria-label="Close menu"
            className="min-h-11 min-w-11 rounded-control text-primary-700 hover:bg-primary-100"
            onClick={onClose}
            type="button"
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>

        <nav
          aria-label="Primary"
          className="min-h-0 flex-1 overflow-y-auto p-3"
        >
          <ul>
            {links.map(({ href, label }) => (
              <li key={href}>
                <a
                  aria-current={
                    isCurrentPath(pathname, href) ? 'page' : undefined
                  }
                  className="flex min-h-11 items-center rounded-control px-3 font-medium text-neutral-900 underline-offset-4 hover:bg-primary-100 aria-[current=page]:underline aria-[current=page]:decoration-2"
                  href={href}
                  onClick={onClose}
                >
                  {label}
                </a>
              </li>
            ))}
            <li>
              <ProductsDisclosure
                categories={categories}
                mobile
                onNavigate={onClose}
              />
            </li>
          </ul>
        </nav>

        <div className="shrink-0 border-t border-neutral-200 p-4">
          <a
            className="flex min-h-11 w-full items-center justify-center rounded-control bg-accent-500 px-4 font-semibold text-primary-900 hover:bg-accent-700 hover:text-white"
            href="/contact"
            onClick={onClose}
          >
            Contact us
          </a>
        </div>
      </aside>
    </div>,
    document.body,
  );
}
