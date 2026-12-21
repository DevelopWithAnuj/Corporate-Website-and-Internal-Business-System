import TokenShowcase from './dev/TokenShowcase.jsx';
import ComponentShowcase from './dev/ComponentShowcase.jsx';
import PublicLayout from './layouts/PublicLayout.jsx';

export default function App() {
  if (import.meta.env.DEV && window.location.pathname === '/_dev/tokens') {
    return <TokenShowcase />;
  }
  if (import.meta.env.DEV && window.location.pathname === '/_dev/components') {
    return <ComponentShowcase />;
  }

  return (
    <PublicLayout>
      <section className="mx-auto flex min-h-[50vh] max-w-3xl flex-col items-center justify-center gap-4 p-6 text-center">
        <h1 className="text-3xl font-semibold text-primary-900">
          URJAVYA POWER PRIVATE LIMITED
        </h1>
        <p className="text-neutral-600">Website under construction.</p>
      </section>
    </PublicLayout>
  );
}
