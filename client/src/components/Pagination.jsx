/**
 * Previous/next controls with an explicit page announcement.
 */
export default function Pagination({ currentPage, onPageChange, totalPages }) {
  const validPage = Number.isInteger(currentPage) && currentPage > 0;
  const validTotal = Number.isInteger(totalPages) && totalPages > 0;

  if (!validPage || !validTotal) {
    throw new RangeError('Pagination requires positive integer page values.');
  }

  return (
    <nav
      className="flex items-center justify-between gap-4"
      aria-label="Pagination"
    >
      <button
        className="min-h-11 rounded-control border border-neutral-400 px-4 text-primary-700 disabled:cursor-not-allowed disabled:opacity-60"
        disabled={currentPage <= 1}
        onClick={() => onPageChange(currentPage - 1)}
        type="button"
      >
        Previous
      </button>
      <span aria-live="polite">
        Page {currentPage} of {totalPages}
      </span>
      <button
        className="min-h-11 rounded-control border border-neutral-400 px-4 text-primary-700 disabled:cursor-not-allowed disabled:opacity-60"
        disabled={currentPage >= totalPages}
        onClick={() => onPageChange(currentPage + 1)}
        type="button"
      >
        Next
      </button>
    </nav>
  );
}
