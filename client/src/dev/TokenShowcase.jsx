const colors = [
  ['Primary 900', 'primary-900'],
  ['Primary 700', 'primary-700'],
  ['Primary 100', 'primary-100'],
  ['Accent 500', 'accent-500'],
  ['Accent 700', 'accent-700'],
  ['Neutral 900', 'neutral-900'],
  ['Neutral 600', 'neutral-600'],
  ['Neutral 400 · control border', 'neutral-400'],
  ['Neutral 200', 'neutral-200'],
  ['Neutral 50', 'neutral-50'],
  ['Success', 'success'],
  ['Warning', 'warning'],
  ['Danger', 'danger'],
  ['Info', 'info'],
];

export default function TokenShowcase() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-10 p-6 sm:p-10">
      <header>
        <p className="text-sm font-semibold uppercase tracking-wide text-primary-700">
          Development only
        </p>
        <h1 className="mt-2 text-4xl font-semibold text-primary-900">
          Design token showcase
        </h1>
        <p className="mt-2 max-w-2xl text-neutral-600">
          Provisional design tokens; replace them when approved brand assets
          arrive.
        </p>
      </header>

      <section aria-labelledby="color-tokens">
        <h2 id="color-tokens" className="mb-4 text-2xl font-semibold">
          Colors
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {colors.map(([label, token]) => (
            <li
              key={token}
              className="flex items-center gap-4 rounded-card border border-neutral-200 bg-white p-4"
            >
              <span
                aria-hidden="true"
                className="size-12 shrink-0 rounded-control"
                style={{ backgroundColor: `var(--color-${token})` }}
              />
              <span>
                <span className="block font-medium text-neutral-900">
                  {label}
                </span>
                <code className="text-sm text-neutral-600">
                  --color-{token}
                </code>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="type-tokens">
        <h2 id="type-tokens" className="mb-4 text-2xl font-semibold">
          Typography
        </h2>
        <div className="grid gap-4 rounded-card border border-neutral-200 bg-white p-6 sm:grid-cols-2">
          <p className="font-sans text-xl">Inter · body and interface text</p>
          <p className="font-heading text-xl font-semibold">
            Poppins · headings
          </p>
          <p className="text-sm">Small · 0.875rem</p>
          <p className="text-base">Base · 1rem</p>
          <p className="text-lg">Large · 1.125rem</p>
          <p className="text-xl">Extra large · 1.25rem</p>
          <p className="text-2xl">2XL · 1.5rem</p>
          <p className="text-3xl">3XL · 1.875rem</p>
          <p className="text-4xl">4XL · 2.25rem</p>
          <p className="text-5xl">5XL · 3rem</p>
        </div>
      </section>

      <section aria-labelledby="space-tokens">
        <h2 id="space-tokens" className="mb-4 text-2xl font-semibold">
          Spacing and radii
        </h2>
        <div className="flex flex-wrap items-end gap-4 rounded-card border border-neutral-200 bg-white p-6">
          {[1, 2, 3, 4, 6, 8, 12, 16].map((step) => (
            <div key={step} className="text-center text-sm text-neutral-600">
              <span
                aria-hidden="true"
                className="mx-auto mb-2 block h-8 bg-primary-700"
                style={{ width: `calc(var(--spacing) * ${step})` }}
              />
              {step * 4}px
            </div>
          ))}
          <span className="rounded-control border border-neutral-400 px-3 py-2">
            Control · 6px
          </span>
          <span className="rounded-card border border-neutral-400 px-3 py-2">
            Card · 12px
          </span>
        </div>
      </section>
    </main>
  );
}
