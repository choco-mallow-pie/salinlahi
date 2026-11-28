/** Keep presentation/QA settings unchanged while making everyday editing cheaper. */
export type RenderProfile = Readonly<{
  name: 'lite' | 'full';
  maxPixelRatio: number;
  maxRenderEdge: number;
  fps: number;
  pausedFps: number;
  antialias: boolean;
  keyShadowSize: number;
  lampShadowSize: number;
  shadowRefreshSeconds: number;
}>;

export const FULL_QUALITY: RenderProfile = {
  name: 'full', maxPixelRatio: 1.5, maxRenderEdge: 1600,
  fps: 0, pausedFps: 0, antialias: true,
  keyShadowSize: 1024, lampShadowSize: 384, shadowRefreshSeconds: .1,
};

export const LITE_QUALITY: RenderProfile = {
  name: 'lite', maxPixelRatio: 1, maxRenderEdge: 1280,
  fps: 30, pausedFps: 10, antialias: false,
  keyShadowSize: 512, lampShadowSize: 256, shadowRefreshSeconds: .2,
};

export function selectQuality(search: string, dev: boolean): RenderProfile {
  const params = new URLSearchParams(search);
  const explicit = params.get('quality');
  if (explicit === 'lite') return LITE_QUALITY;
  if (explicit === 'full') return FULL_QUALITY;
  return dev && !params.has('qa') ? LITE_QUALITY : FULL_QUALITY;
}

/** Schedule against real elapsed time, not a fixed simulation timestep. */
export class PreviewCadence {
  private deadline = 0;
  private rate = 0;

  shouldFrame(now: number, fps: number): boolean {
    if (!fps) { this.rate = 0; return true; }
    const interval = 1000 / fps;
    if (this.rate !== fps) {
      this.rate = fps;
      this.deadline = now + interval;
      return true;
    }
    if (now + .5 < this.deadline) return false;
    // Preserve the cadence across refresh rates without catch-up bursts.
    this.deadline = Math.max(this.deadline + interval, now + 1);
    return true;
  }
}
