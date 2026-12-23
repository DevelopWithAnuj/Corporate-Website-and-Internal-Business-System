import PublicFooter from './PublicFooter.jsx';
import PublicHeader from './PublicHeader.jsx';

/**
 * Shared public-site shell with a skip link and semantic landmarks.
 */
export default function PublicLayout({ children }) {
  return (
    <>
      <a
        className="sr-only z-[60] rounded-control bg-white px-4 py-3 text-primary-900 focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        href="#main-content"
      >
        Skip to main content
      </a>
      <PublicHeader />
      <main id="main-content">{children}</main>
      <PublicFooter />
    </>
  );
}
