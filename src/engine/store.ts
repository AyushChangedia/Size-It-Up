import { STORE } from '../config';

/** localStorage that never throws: private windows and full disks just mean "nothing saved". */
const memory = new Map<string, string>();
const area = (): Storage | null => {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
};

export function load<T>(name: string, fallback: T): T {
  const key = `${STORE}:${name}`;
  try {
    const raw = area()?.getItem(key) ?? memory.get(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function save(name: string, value: unknown): boolean {
  const key = `${STORE}:${name}`;
  const raw = JSON.stringify(value);
  memory.set(key, raw);
  try {
    area()?.setItem(key, raw);
    return true;
  } catch {
    return false;
  }
}

export function forget(name: string): void {
  const key = `${STORE}:${name}`;
  memory.delete(key);
  try {
    area()?.removeItem(key);
  } catch {
    /* nothing was stored */
  }
}
