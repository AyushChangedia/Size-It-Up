type Painter = (dt: number) => boolean | void;

/** One animation loop for everything on the board. It sleeps when nothing moves. */
export class Loop {
  private painters = new Set<Painter>();
  private frame = 0;
  private last = 0;

  add(p: Painter): () => void {
    this.painters.add(p);
    this.wake();
    return () => {
      this.painters.delete(p);
      if (!this.painters.size && this.frame) {
        cancelAnimationFrame(this.frame);
        this.frame = 0;
      }
    };
  }

  wake(): void {
    if (!this.frame) this.frame = requestAnimationFrame(this.run);
  }

  private run = (now: number): void => {
    const gap = (now - this.last) / 1000;
    const dt = gap > 0 && gap < 0.1 ? gap : 1 / 60;
    this.last = now;
    this.frame = 0;
    let more = false;
    for (const p of [...this.painters]) more = p(dt) === true || more;
    if (more) this.wake();
  };
}
