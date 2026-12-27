import type { ArtRef, Dimension } from '../art';

export type { Dimension } from '../art';

export type CategoryId =
  | 'everyday' | 'animals' | 'human' | 'vehicles' | 'buildings' | 'nature'
  | 'geography' | 'prehistoric' | 'space' | 'science' | 'technology' | 'oddities';

export interface Source {
  id: string;
  title: string;
  publisher: string;
  url: string;
}

/** One entry of the database, with its size already converted to metres. */
export interface GameObject {
  id: string;
  name: string;
  category: CategoryId;
  /** family of look-alikes that should not meet each other, e.g. "big cats" */
  group: string;
  dimension: Dimension;
  /** the number as published */
  value: number;
  unit: string;
  /** the same size in metres */
  meters: number;
  /** what exactly was measured, in plain words */
  measured: string;
  /** true when the size varies or is estimated */
  approx: boolean;
  /** typical range in the published unit */
  range?: [number, number];
  description: string;
  source: string[];
  art: ArtRef;
  /** 3 = everybody knows it, 1 = a discovery */
  familiarity: 1 | 2 | 3;
  /** kilograms, when a reliable figure exists */
  kg?: number;
  massNote?: string;
}

/** A question about something that has no size to measure. */
export interface Concept {
  id: string;
  name: string;
  question: string;
  options: string[];
  answer: number;
  explanation: string;
  source: string[];
}

export interface Surprise {
  a: string;
  b: string;
  why: string;
}

export interface Dataset {
  objects: GameObject[];
  byId: Map<string, GameObject>;
  sources: Map<string, Source>;
  concepts: Concept[];
  surprises: Surprise[];
}
