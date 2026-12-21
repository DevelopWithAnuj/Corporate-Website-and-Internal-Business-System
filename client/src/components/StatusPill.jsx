import Badge from './Badge.jsx';

/**
 * A text-first status pill that never relies on color alone.
 */
export default function StatusPill({ status, variant = 'neutral' }) {
  return <Badge variant={variant}>{status}</Badge>;
}
