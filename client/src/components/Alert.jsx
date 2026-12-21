const styles = {
  error: 'border-danger text-danger',
  info: 'border-info text-info',
  success: 'border-success text-success',
  warning: 'border-warning text-warning',
};

/**
 * An inline message announced politely, or assertively for errors.
 */
export default function Alert({ children, className = '', status = 'info' }) {
  return (
    <div
      className={`rounded-control border-l-4 bg-white p-4 ${styles[status]} ${className}`}
      role={status === 'error' ? 'alert' : 'status'}
    >
      {children}
    </div>
  );
}
