import { primaryLinks, publicSiteConfig } from '../config/publicSite.js';

/**
 * Public footer that omits unset company contact and social details.
 */
export default function PublicFooter() {
  const { address, email, phone } = publicSiteConfig.contact;
  const {
    companyName,
    description,
    legalLinks,
    productCategories,
    socialLinks,
  } = publicSiteConfig;

  return (
    <footer className="bg-primary-900 text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <section>
          <h2 className="font-heading text-lg font-semibold">{companyName}</h2>
          {description && <p className="mt-3 max-w-xs">{description}</p>}
          {address && <address className="mt-3 not-italic">{address}</address>}
          {phone && (
            <p className="mt-2">
              <a href={`tel:${phone}`}>{phone}</a>
            </p>
          )}
          {email && (
            <p className="mt-2">
              <a href={`mailto:${email}`}>{email}</a>
            </p>
          )}
        </section>

        <nav aria-label="Footer quick links">
          <h2 className="font-semibold">Quick links</h2>
          <ul className="mt-3 space-y-1">
            {primaryLinks.map(({ href, label }) => (
              <li key={href}>
                <a
                  className="inline-flex min-h-11 items-center rounded-control text-white underline-offset-4 hover:underline"
                  href={href}
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <section>
          <h2 className="font-semibold">Products</h2>
          {productCategories.length > 0 ? (
            <ul className="mt-3 space-y-1">
              {productCategories.map(({ href, name }) => (
                <li key={href}>
                  <a
                    className="inline-flex min-h-11 items-center rounded-control text-white underline-offset-4 hover:underline"
                    href={href}
                  >
                    {name}
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-white/80">
              Product categories will appear here when available.
            </p>
          )}
        </section>

        <section>
          <h2 className="font-semibold">More information</h2>
          {socialLinks.length > 0 && (
            <ul className="mt-3 space-y-1">
              {socialLinks.map(({ href, label }) => (
                <li key={href}>
                  <a
                    className="inline-flex min-h-11 items-center rounded-control text-white underline-offset-4 hover:underline"
                    href={href}
                    rel="noreferrer"
                    target="_blank"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          )}
          {legalLinks.map(({ href, label, pending }) => (
            <p key={href} className="mt-3">
              {pending ? (
                <span>{label} content pending</span>
              ) : (
                <a
                  className="inline-flex min-h-11 items-center rounded-control text-white underline-offset-4 hover:underline"
                  href={href}
                >
                  {label}
                </a>
              )}
            </p>
          ))}
        </section>
      </div>

      <div className="border-t border-white/20 px-4 py-4 text-center text-sm text-white/80">
        © {new Date().getFullYear()} {companyName}
      </div>
    </footer>
  );
}
