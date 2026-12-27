import { APP_NAME } from '../config';

/** The name, each letter larger than the last. */
export const Wordmark = ({ className = '' }: { className?: string }) => (
  <span className={`wordmark ${className}`} role="img" aria-label={APP_NAME}>
    {[...APP_NAME].map((c, i) => <span key={i} aria-hidden="true" style={{ fontSize: `${(0.36 * 1.227 ** i).toFixed(3)}em` }}>{c}</span>)}
  </span>
);
