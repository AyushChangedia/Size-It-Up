/** Paints pictures away from the page, so that nothing on it has to wait. */
import font from '@fontsource-variable/mona-sans/files/mona-sans-latin-wdth-normal.woff2?url';
import type { Subject } from './gallery';
import { FACE, render, type Picture } from './render';

const desk = self as unknown as { postMessage(message: unknown, transfer?: Transferable[]): void; onmessage: ((e: MessageEvent<Subject & { side: number }>) => void) | null; fonts?: FontFaceSet };

/** Letters on number plates and labels. Without the typeface they are set in the usual one of the device. */
let letters: Promise<unknown> | undefined;
const typeface = async (): Promise<void> => {
  try { desk.fonts?.add(await new FontFace(FACE, `url(${new URL(font, import.meta.url).href})`, { weight: '200 900', stretch: '75% 125%' }).load()); } catch { /* the usual one */ }
};

desk.onmessage = async ({ data: { art, look, side } }) => {
  try {
    if (art.s.some((s) => s[0] === 't')) await (letters ??= typeface());
    const { image, k, pad } = render(art, look, side);
    const sheet = (image as OffscreenCanvas).transferToImageBitmap();
    desk.postMessage({ image: sheet, k, pad } satisfies Picture, [sheet]);
  } catch (e) {
    desk.postMessage(String(e));
  }
};
desk.postMessage(new OffscreenCanvas(1, 1).getContext('2d') ? 'ready' : 'unable');
