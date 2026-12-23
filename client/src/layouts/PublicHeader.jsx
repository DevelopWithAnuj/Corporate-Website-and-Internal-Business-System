import { useEffect, useState } from 'react';
import ProductsDisclosure from '../components/ProductsDisclosure.jsx';
import { primaryLinks, publicSiteConfig } from '../config/publicSite.js';
import MobileNavigation from './MobileNavigation.jsx';

function isCurrentPath(pathname, href) {
  return href === '/'
    ? pathname === '/'
    : pathname === href || pathname.startsWith(`${href}/`);
}

function getWhatsAppHref(number) {
  if (!number) return null;
  if (!/^\d{8,15}$/.test(number)) {
    throw new TypeError(
      'The configured WhatsApp number must contain 8–15 digits.',
    );
  }
  return `https://wa.me/${number}`;
}

/**
 * Responsive public-site header with a keyboard-operable mobile drawer.
 */
export default function PublicHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [compact, setCompact] = useState(false);
  const pathname = window.location.pathname;
  const { companyName, contact, productCategories } = publicSiteConfig;
  const whatsappHref = getWhatsAppHref(contact.whatsappNumber);
  const hasContact = contact.phone || contact.email;
  useEffect(() => {
    function handleScroll() {
      setCompact(window.scrollY > 24);
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200 bg-white/95 backdrop-blur">
      {hasContact && (
        <div className="hidden bg-primary-900 text-white sm:block">
          <div className="mx-auto flex max-w-7xl justify-end gap-6 px-4 py-2 text-sm">
            {contact.phone && (
              <a href={`tel:${contact.phone}`}>{contact.phone}</a>
            )}
            {contact.email && (
              <a href={`mailto:${contact.email}`}>{contact.email}</a>
            )}
          </div>
        </div>
      )}

      <div
        className={`mx-auto flex ${compact ? 'min-h-16' : 'min-h-20'} max-w-7xl items-center justify-between gap-4 px-4 transition-[min-height] duration-200 motion-reduce:transition-none`}
      >
        <a
          aria-label={companyName}
          className={`inline-flex shrink-0 items-center gap-2 rounded-control font-heading font-bold leading-tight text-primary-900 ${compact ? 'text-base' : 'text-lg sm:text-xl'}`}
          href="/"
        >
          <img
            alt=""
            className="size-10 shrink-0"
            height="40"
            src="/favicons/android-chrome-192x192.png"
            width="40"
          />
          <span>{companyName}</span>
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          <ul className="flex items-center gap-1">
            {primaryLinks.map(({ href, label }) => (
              <li key={href}>
                <a
                  aria-current={
                    isCurrentPath(pathname, href) ? 'page' : undefined
                  }
                  className="flex min-h-11 items-center rounded-control px-2 text-sm font-medium text-neutral-900 underline-offset-4 hover:bg-primary-100 aria-[current=page]:underline aria-[current=page]:decoration-2"
                  href={href}
                >
                  {label}
                </a>
              </li>
            ))}
            <li>
              <ProductsDisclosure categories={productCategories} />
            </li>
          </ul>
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          {whatsappHref && (
            <a
              className="flex min-h-11 items-center rounded-control px-3 text-sm font-semibold text-success hover:bg-primary-100"
              href={whatsappHref}
              rel="noreferrer"
              target="_blank"
            >
              WhatsApp
            </a>
          )}
          <a
            className="flex min-h-11 items-center rounded-control px-3 text-sm font-medium text-primary-700 hover:bg-primary-100"
            href="/login"
          >
             Sign In / Sign Up
          </a>
        </div>

        <button
          aria-controls="mobile-navigation"
          aria-expanded={menuOpen}
          aria-label="Menu"
          className="flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-control border border-neutral-400 px-3 text-primary-900 hover:bg-primary-100 lg:hidden"
          onClick={() => setMenuOpen(true)}
          type="button"
        >
          <svg
            aria-hidden="true"
            className="size-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M4 6h16M4 12h16M4 18h16" />
          </svg>
          <span>Menu</span>
        </button>
      </div>

      <MobileNavigation
        categories={productCategories}
        companyName={companyName}
        links={primaryLinks}
        onClose={() => setMenuOpen(false)}
        open={menuOpen}
      />
    </header>
  );
}
