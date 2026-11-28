export const SKIP_HOLD_MS = 800;

/** Keeps Escape taps and deliberate holds separate, without relying on key-repeat. */
export class EscapeSkipHold {
  private began: number | null = null;
  private consumed = false;

  get active() { return this.began !== null; }

  press(now: number) {
    if (this.began === null) {
      this.began = now;
      this.consumed = false;
    }
  }

  progress(now: number) {
    return this.began === null ? 0 : Math.max(0, Math.min(1, (now - this.began) / SKIP_HOLD_MS));
  }

  consume(now: number): boolean {
    if (this.began === null || this.consumed || this.progress(now) < 1) return false;
    this.consumed = true;
    return true;
  }

  release(now: number): 'tap' | 'skip' | 'none' {
    if (this.began === null) return 'none';
    const skipped = this.consumed || this.progress(now) >= 1;
    this.cancel();
    return skipped ? 'skip' : 'tap';
  }

  cancel() {
    this.began = null;
    this.consumed = false;
  }
}
