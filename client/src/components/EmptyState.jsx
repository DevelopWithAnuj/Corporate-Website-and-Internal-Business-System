/**
 * Explains an empty view and optionally provides a next action.
 */
export default function EmptyState({
  action,
  description,
  title = 'Nothing here yet',
}) {
  return (
    <section className="rounded-card border border-neutral-200 bg-white p-8 text-center">
      <h2 className="text-xl font-semibold text-primary-900">{title}</h2>
      {description && <p className="mt-2 text-neutral-600">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </section>
  );
}
