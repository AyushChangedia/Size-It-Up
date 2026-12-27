import { forget, load, save } from './store';

const KEY = 'history:v1';
/** Oldest comparisons are dropped only beyond this many, far more than a full tour of the collection. */
const LIMIT = 40_000;

/** Short stable code for an object id (FNV-1a). The build checks that codes never collide. */
export function code(id: string): string {
  let c = codes.get(id);
  if (!c) {
    let h = 0x811c9dc5;
    for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 0x01000193);
    codes.set(id, (c = (h >>> 0).toString(36)));
  }
  return c;
}
const codes = new Map<string, string>();
export const pairKey = (a: string, b: string): string => {
  const [x, y] = [code(a), code(b)];
  return x < y ? `${x}.${y}` : `${y}.${x}`;
};

interface Saved {
  pairs: string[];
  seen: Record<string, number>;
  concepts: string[];
}

/** Remembers every comparison ever shown on this device. */
export class History {
  private pairs: Set<string>;
  private seen: Map<string, number>;
  private concepts: Set<string>;

  constructor(saved?: Partial<Saved>) {
    this.pairs = new Set(saved?.pairs ?? []);
    this.seen = new Map(Object.entries(saved?.seen ?? {}));
    this.concepts = new Set(saved?.concepts ?? []);
  }

  static load(): History {
    const s = load<Partial<Saved>>(KEY, {});
    return new History(s && Array.isArray(s.pairs) ? s : {});
  }

  hasPair(a: string, b: string): boolean {
    return this.pairs.has(pairKey(a, b));
  }
  timesSeen(id: string): number {
    return this.seen.get(code(id)) ?? 0;
  }
  hasConcept(id: string): boolean {
    return this.concepts.has(id);
  }

  addPair(a: string, b: string): void {
    this.pairs.add(pairKey(a, b));
    for (const id of [a, b]) this.seen.set(code(id), this.timesSeen(id) + 1);
    if (this.pairs.size > LIMIT) this.pairs = new Set([...this.pairs].slice(-LIMIT));
    this.persist();
  }
  addConcept(id: string): void {
    this.concepts.add(id);
    this.persist();
  }

  get pairCount(): number {
    return this.pairs.size;
  }
  get objectCount(): number {
    return this.seen.size;
  }

  reset(): void {
    this.pairs.clear();
    this.seen.clear();
    this.concepts.clear();
    forget(KEY);
  }

  toJSON(): Saved {
    return { pairs: [...this.pairs], seen: Object.fromEntries(this.seen), concepts: [...this.concepts] };
  }
  private persist(): void {
    save(KEY, this);
  }
}
