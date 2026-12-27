import { useSyncExternalStore } from 'react';

export type Route = { name: 'home' } | { name: 'play' } | { name: 'results' } | { name: 'library' } | { name: 'thing'; id: string };

/** Addresses are plain names after the hash: #play, #library, #thing-blue-whale. */
export function readRoute(hash: string): Route {
  const h = hash.replace(/^#\/?/, '');
  if (h === 'play' || h === 'results' || h === 'library') return { name: h };
  if (h.startsWith('thing-')) return { name: 'thing', id: h.slice(6) };
  return { name: 'home' };
}

const listen = (l: () => void) => {
  window.addEventListener('hashchange', l);
  return () => window.removeEventListener('hashchange', l);
};
const hash = () => window.location.hash;
export const useRoute = (): Route => readRoute(useSyncExternalStore(listen, hash, () => ''));

/** `replace` keeps the current entry out of the browser history. */
export function go(to: string, replace = false): void {
  const next = `#${to}`;
  if (window.location.hash === next || (!to && !window.location.hash)) return;
  if (replace) {
    window.history.replaceState(null, '', next);
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  } else window.location.hash = to;
}
