import type { ArtRef, Dimension } from '../art';

export type { Dimension } from '../art';

export type CategoryId =
  | 'everyday' | 'animals' | 'human' | 'vehicles' | 'buildings' | 'nature'
  | 'geography' | 'prehistoric' | 'space' | 'science' | 'technology' | 'oddities';

export interface Source {
  id: string;
  title: string;
  /** missing, like the address, for kinds of sources without a single page, such as makers' data sheets */
  publisher?: string;
  url?: string;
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
  /** colours and materials, where they differ from other things with the same drawing (see data/looks.json) */
  look?: string;
  /** 3 = everybody knows it, 1 = a discovery */
  familiarity: 1 | 2 | 3;
  /** published mass, where a reliable figure exists */
  mass?: { value: number; unit: string; approx?: boolean };
  /** the same mass in kilograms */
  kg?: number;
  /** encyclopedia article for further reading */
  wiki?: string;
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
