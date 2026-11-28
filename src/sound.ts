import { captionCards, voiceCardAt } from './voice';
import type { CueId } from './dialogue';

type Cue = 'paper' | 'ink' | 'chalk' | 'ember' | 'rewind' | 'fold' | 'climax' | 'step' | 'bell'
  | 'knock' | 'keys' | 'stove' | 'harbor' | 'press' | 'drawer'
  | 'tram' | 'sentry' | 'arrival' | 'leave' | 'cough' | 'patientBell' | 'record' | 'wood';
type VoiceLanguage = 'en' | 'tl';

// Continuous stereo beds share one transport. Changing rooms fades their gains,
// so returning to a room retains its ambient phase.
export class Soundscape {
  private ctx?: AudioContext;
  private master?: GainNode;
  private roomMix?: GainNode;
  private bedMix?: GainNode;
  private effects?: GainNode;
  private speechLevel?: GainNode;
  private doorway?: StereoPannerNode;
  private noise?: AudioBuffer;
  private cough?: Promise<AudioBuffer | null>;
  private beds: Float32Array[][] = [];
  private buses: GainNode[] = [];
  private voices = new Map<string, Promise<AudioBuffer>>();
  private voiceSource?: AudioBufferSourceNode;
  private activeVoice: { cue: string; language: VoiceLanguage; started: number; duration: number } | null = null;
  private voiceErrors = 0;
  private room = 0;
  private nextCrackle = 0;
  private nextDistant = 0;
  private nextTick = 0;
  private birdHeard = false;
  private pressRunning = false;
  private effectLevel = 1;
  private seed = 1896;
  private inAfternoon = false;
  muted = false;
  events: Partial<Record<Cue, number>> = {};

  private random() {
    this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0;
    return this.seed / 4294967296;
  }

  prepare() {
    if (this.beds.length || this.buses.length) return;
    for (let room = 0; room < 3; room++) {
      const channels = [];
      for (let channel = 0; channel < 2; channel++) {
        let low = 0;
        const track = new Float32Array(11025 * 8);
        for (let i = 0; i < track.length; i++) {
          const s = i / 11025;
          const air = this.random() * 2 - 1;
          low = (low + air * 0.045) / 1.045;
          const swell = 0.5 + 0.5 * Math.cos((s * Math.PI) / 2 + channel * 0.3);
          const edge = Math.min(1, i / 180, (track.length - i - 1) / 180);
          if (room === 0) {
            track[i] = edge * (low * (.055 + .038 * swell) + air * .0024);
          } else if (room === 1) {
            // A winter draft whistles softly past the sash.
            const sash = Math.sin(s * Math.PI * 2 * (230 + channel)) * .008 * swell ** 4;
            track[i] = edge * (low * (.13 + .04 * swell) + sash);
          } else {
            // Rain on the shutters rides above the harbour swell.
            const rain = Math.max(0, Math.sin(s * Math.PI * 11.25 + channel)) ** 5;
            track[i] = edge * (low * (.11 + .19 * swell) + air * (.009 + .014 * rain));
          }
        }
        channels.push(track);
      }
      this.beds.push(channels);
    }
  }

  prime() {
    if (!this.ctx) {
      const ctx = new AudioContext();
      this.ctx = ctx;
      this.master = ctx.createGain();
      this.master.gain.value = 0;
      this.roomMix = ctx.createGain();
      this.roomMix.connect(this.master);
      this.bedMix = ctx.createGain();
      this.bedMix.gain.value = 0;
      this.bedMix.connect(this.roomMix);
      this.effects = ctx.createGain();
      this.effects.connect(this.roomMix);
      this.speechLevel = ctx.createGain();
      this.speechLevel.connect(this.master);
      this.doorway = ctx.createStereoPanner();
      this.doorway.pan.value = -.24;
      this.doorway.connect(this.speechLevel);
      this.cough = fetch(import.meta.env.BASE_URL + 'voice/clinic-cough.mp3')
        .then(r => r.arrayBuffer()).then(data => ctx.decodeAudioData(data)).catch(() => null);
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -14;
      this.master.connect(compressor).connect(ctx.destination);
      this.noise = ctx.createBuffer(1, 32000, 16000);
      const data = this.noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = this.random() * 2 - 1;
      this.prepare();
      for (let room = 0; room < this.beds.length; room++) {
        const bus = ctx.createGain();
        bus.gain.value = room === this.room ? 1 : 0;
        bus.connect(this.bedMix);
        this.buses.push(bus);
        const buffer = ctx.createBuffer(2, 11025 * 8, 11025);
        this.beds[room].forEach((track, channel) => buffer.getChannelData(channel).set(track));
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.loop = true;
        source.connect(bus);
        source.start();
      }
      this.beds = [];
      this.nextDistant = ctx.currentTime + 4;
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume().catch(() => {});
  }

  unlock() {
    this.wakeRoom(false);
  }

  beginAfternoon() {
    this.wakeRoom(true);
  }

  private wakeRoom(opening: boolean) {
    this.prime();
    if (this.inAfternoon) return;
    this.inAfternoon = true;
    const now = this.ctx!.currentTime;
    if (opening) {
      this.master!.gain.cancelScheduledValues(now);
      this.master!.gain.setValueAtTime(this.muted ? 0 : .68, now);
    } else this.setMuted(this.muted);
    const bed = this.bedMix!.gain;
    bed.cancelScheduledValues(now);
    bed.setValueAtTime(opening ? 0 : 1, now);
    if (opening) {
      bed.linearRampToValueAtTime(1, now + 1.5);
      this.play('wood');
    }
    this.nextDistant = now + 5;
  }

  endAfternoon() {
    this.stopVoice();
    this.inAfternoon = false;
    this.birdHeard = false;
    this.pressRunning = false;
    this.events = {};
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.master!.gain.cancelScheduledValues(now);
    this.master!.gain.setValueAtTime(0, now);
    this.bedMix!.gain.cancelScheduledValues(now);
    this.bedMix!.gain.setValueAtTime(0, now);
    this.roomMix!.gain.cancelScheduledValues(now);
    this.roomMix!.gain.setValueAtTime(1, now);
    // Scheduled footsteps and plucked strings finish on the old, disconnected bus.
    this.effects!.disconnect();
    this.effects = this.ctx.createGain();
    this.effects.connect(this.roomMix!);
  }

  setMuted(value: boolean) {
    this.muted = value;
    if (this.ctx) this.master!.gain.setTargetAtTime(value || !this.inAfternoon ? 0 : 0.68, this.ctx.currentTime, 0.022);
  }

  location(room: number, printed = this.pressRunning) {
    this.pressRunning = printed;
    if (this.room === room) return;
    this.room = room;
    if (this.ctx) {
      this.buses.forEach((b, i) => b.gain.setTargetAtTime(i === room ? 1 : 0, this.ctx!.currentTime, 0.38));
      this.nextDistant = this.ctx.currentTime + 5 + this.random() * 5;
    }
  }

  visibility(hidden: boolean) {
    if (this.ctx) void (hidden ? this.ctx.suspend() : this.ctx.resume()).catch(() => {});
  }

  get status() {
    return this.ctx?.state ?? 'unopened';
  }

  get voiceStatus() {
    const v = this.activeVoice;
    const elapsed = v && this.voiceSource ? Math.max(0, Math.min(v.duration, this.ctx!.currentTime - v.started)) : 0;
    const cards = v ? captionCards[v.language][v.cue as CueId] : [];
    const cardBreak = cards[1]?.start ?? 0;
    return { cue: v?.cue ?? null, language: v?.language ?? null, playing: !!this.voiceSource && this.ctx?.state === 'running',
      elapsed, duration: v?.duration ?? 0, card: voiceCardAt(cards, elapsed), cardBreak, errors: this.voiceErrors };
  }

  private duck(on: boolean) {
    if (this.ctx && this.roomMix) {
      const gain = this.roomMix.gain;
      gain.cancelScheduledValues(this.ctx.currentTime);
      gain.setTargetAtTime(on ? .36 : 1, this.ctx.currentTime, on ? .045 : .23);
    }
  }

  stopVoice() {
    this.activeVoice = null;
    if (this.voiceSource) {
      this.voiceSource.onended = null;
      this.voiceSource.stop();
      this.voiceSource.disconnect();
      this.voiceSource = undefined;
    }
    this.duck(false);
  }

  voice(id: string, language: VoiceLanguage, done?: () => void, quiet = false) {
    this.stopVoice();
    const ctx = this.ctx;
    const v = { cue: id, language, started: 0, duration: 0 };
    this.activeVoice = v;
    const finish = () => {
      if (this.activeVoice !== v) return;
      this.activeVoice = null;
      this.voiceSource?.disconnect();
      this.voiceSource = undefined;
      this.duck(false);
      done?.();
    };
    if (!ctx || !this.inAfternoon) {
      queueMicrotask(finish);
      return;
    }
    const key = language + '/' + id;
    let load = this.voices.get(key);
    if (!load) {
      const url = import.meta.env.BASE_URL + 'voice/' + key + '.mp3?v=20261129';
      load = fetch(url).then(response => {
        if (!response.ok) throw new Error('Unplayable voice cue ' + key);
        return response.arrayBuffer();
      }).then(data => ctx.decodeAudioData(data)).catch(error => {
        this.voices.delete(key);
        this.voiceErrors++;
        throw error;
      });
      this.voices.set(key, load);
    }
    void load.then(buffer => {
      // A different scene or language may have replaced the line while loading.
      if (this.activeVoice !== v) return;
      const source = ctx.createBufferSource();
      this.voiceSource = source;
      source.buffer = buffer;
      this.speechLevel!.gain.value = quiet ? .5012 : 1;
      source.connect(id === 'F08' ? this.doorway! : this.speechLevel!);
      source.onended = finish;
      // The 29 Nov opening recording includes an anachronistic spoken title
      // after the actual thought. Stop at the natural sentence ending instead.
      const openingEnd = id === 'F01' ? (language === 'en' ? 6.35 : 7.12) : buffer.duration;
      v.duration = Math.min(openingEnd, buffer.duration);
      v.started = ctx.currentTime;
      this.duck(true);
      source.start();
      if (v.duration < buffer.duration) source.stop(v.started + v.duration);
    }).catch(finish);
  }

  private tone(
    hz: number,
    delay: number,
    length: number,
    gain: number,
    pan: number,
    endHz = hz,
    type: OscillatorType = 'sine'
  ) {
    const ctx = this.ctx!;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator(),
      envelope = ctx.createGain(),
      stereo = ctx.createStereoPanner();
    osc.type = type;
    osc.frequency.setValueAtTime(hz, t);
    osc.frequency.exponentialRampToValueAtTime(endHz, t + length);
    envelope.gain.setValueAtTime(0.00001, t);
    envelope.gain.exponentialRampToValueAtTime(Math.max(.00001, gain * this.effectLevel), t + Math.min(length / 7, 0.027));
    envelope.gain.exponentialRampToValueAtTime(0.00001, t + length);
    stereo.pan.value = pan;
    osc.connect(envelope).connect(stereo).connect(this.effects!);
    osc.start(t);
    osc.stop(t + length + 0.02);
    osc.onended = () => {
      osc.disconnect();
      envelope.disconnect();
      stereo.disconnect();
    };
  }

  private breath(delay: number, length: number, hz: number, amount: number, pan: number, q = 1) {
    const ctx = this.ctx!,
      t = ctx.currentTime + delay;
    const source = ctx.createBufferSource(),
      band = ctx.createBiquadFilter();
    const gain = ctx.createGain(),
      stereo = ctx.createStereoPanner();
    source.buffer = this.noise!;
    source.loop = true;
    band.type = 'bandpass';
    band.frequency.value = hz;
    band.Q.value = q;
    gain.gain.setValueAtTime(0.00001, t);
    gain.gain.exponentialRampToValueAtTime(Math.max(.00001, amount * this.effectLevel), t + length * 0.18);
    gain.gain.exponentialRampToValueAtTime(0.00001, t + length);
    stereo.pan.value = pan;
    source.connect(band).connect(gain).connect(stereo).connect(this.effects!);
    source.start(t, this.random());
    source.stop(t + length + 0.01);
    source.onended = () => {
      source.disconnect();
      band.disconnect();
      gain.disconnect();
      stereo.disconnect();
    };
  }

  private boots(delay: number, level: number, pan: number) {
    this.breath(delay, .14, 172, .18 * level, pan, .72);
    this.tone(91, delay + .025, .10, .047 * level, pan, 58);
    this.breath(delay + .085, .105, 610, .05 * level, pan, 1.1);
  }

  private guitar(hz: number, delay: number, level: number) {
    const ctx = this.ctx!;
    const rate = 22050;
    const ring = Float32Array.from({ length: Math.round(rate / hz) }, () => this.random() * 2 - 1);
    const buffer = ctx.createBuffer(1, rate * 3, rate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) {
      const pos = i % ring.length;
      samples[i] = ring[pos] * level * Math.min(i / 36, 1) * Math.exp(-i / rate);
      ring[pos] = .498 * (ring[pos] + ring[(pos + 1) % ring.length]);
    }
    const string = ctx.createBufferSource();
    string.buffer = buffer;
    string.connect(this.effects!);
    string.onended = () => string.disconnect();
    string.start(ctx.currentTime + delay);
  }

  play(cue: Cue, volume = 1) {
    if (!this.ctx || !this.inAfternoon) return;
    this.effectLevel = Math.min(1, Math.max(0, volume));
    this.events[cue] = (this.events[cue] ?? 0) + 1;
    switch (cue) {
      case 'wood':
        this.breath(0, .095, 605, .19, .08, 1.1);
        this.tone(206, .012, .16, .087, .08, 128);
        this.tone(552, .019, .082, .030, .08, 380, 'triangle');
        break;
      case 'tram':
        for (const d of [0, .35]) {
          this.tone(792, d, .64, .048, -.52);
          this.tone(1675, d, .34, .025, -.52);
        }
        this.breath(.09, 1.9, 480, .091, -.64, .8);
        break;
      case 'sentry':
        for (const [i, d] of [0, .56, 1.12].entries()) this.boots(d, .60 + .14 * i, -.71 + .1 * i);
        this.tone(1830, 1.42, .15, .018, -.47);
        break;
      case 'arrival':
        for (let i = 0; i < 5; i++) {
          this.boots(i * .47, .34 + i * .14, -.69 + i * .095);
          if (i > 0) this.boots(i * .47 + .19, .19 + i * .045, -.62 + i * .08);
        }
        this.tone(2011, 2.07, .24, .032, -.28);
        this.tone(2540, 2.16, .19, .021, -.28);
        this.breath(2.39, .34, 570, .14, -.27, 1.4);
        this.tone(248, 2.78, .58, .035, -.27, 167, 'triangle');
        break;
      case 'leave':
        this.tone(176, 0, .53, .032, -.32, 240, 'triangle');
        this.breath(.52, .3, 576, .12, -.35, 1.4);
        for (let i = 0; i < 5; i++) this.boots(.88 + .51 * i, .66 * Math.exp(-.58 * i), -.4 - i * .1);
        break;
      case 'cough': {
        const ctx = this.ctx;
        const bus = this.effects!;
        void this.cough?.then(buffer => {
          if (!buffer || this.room !== 2) return;
          const source = ctx.createBufferSource(), glass = ctx.createStereoPanner();
          glass.pan.value = .44;
          source.buffer = buffer;
          source.connect(glass).connect(bus);
          source.onended = () => { source.disconnect(); glass.disconnect(); };
          source.start();
        });
        break;
      }
      case 'patientBell':
        for (const d of [0, .28, .62]) {
          this.tone(1084, d, .65, .068, .33);
          this.tone(2310, d + .002, .32, .024, .33);
        }
        break;
      case 'record':
        for (const [i, hz] of [146.83, 220, 293.66, 329.63, 293.66].entries())
          this.guitar(hz, i * .55, .31 * this.effectLevel);
        break;
      case 'knock':
        for (const d of [0, .28]) {
          this.breath(d, .12, 460, .12, -.43, .9);
          this.tone(139, d, .14, .06, -.43, 86);
        }
        break;
      case 'keys':
        for (const [i, hz] of [1860, 2560, 1710, 3100].entries()) {
          this.tone(hz, i * .075, .18, .019, -.36 + .05 * i);
        }
        break;
      case 'stove':
        this.breath(0, .2, 810, .15, .24, 1.4);
        this.tone(690, .14, .23, .049, .25, 645, 'triangle');
        this.tone(1133, .16, .16, .023, .25);
        break;
      case 'harbor':
        this.tone(126, 0, 1.8, .046, -.72, 122, 'triangle');
        this.tone(190, .06, 1.63, .019, -.7, 184);
        this.breath(0, 2.05, 360, .06, -.7, 1.75);
        break;
      case 'press':
        this.pressRunning = true;
        for (const d of [0, .49]) {
          this.breath(d, .3, 660, .077, -.48, 1.35);
          this.tone(113, d + .24, .17, .059, -.48, 69);
        }
        break;
      case 'drawer':
        this.breath(0, .39, 490, .15, -.28, 1.7);
        this.tone(136, .39, .12, .066, -.28, 82);
        break;
      case 'bell':
        [1, 2.01, 2.72, 4.16].forEach((partial, i) =>
          this.tone(229 * partial, 0, 3.3 / (1 + i * 0.4), 0.033 / (i + 1), -0.65)
        );
        break;
      case 'step':
        this.breath(0, 0.17, 165, 0.19, -0.35, 0.65);
        this.breath(0.045, 0.14, 810, 0.036, -0.3);
        break;
      case 'paper':
      case 'fold':
      case 'ink':
      case 'chalk': {
        const strokes = cue === 'ink' || cue === 'chalk' ? 7 : 3;
        for (let i = 0; i < strokes; i++)
          this.breath(
            i * (cue === 'fold' ? 0.17 : 0.082),
            0.09 + this.random() * 0.1,
            (cue === 'chalk' ? 3250 : cue === 'ink' ? 2100 : 1120) + 1100 * this.random(),
            0.12,
            0.16 + i * 0.016,
            cue === 'chalk' ? 3 : 1.1
          );
        break;
      }
      case 'ember':
        this.breath(0, 1.1, 540, 0.36, -0.25, 0.65);
        for (let i = 0; i < 9; i++)
          this.breath(
            this.random() * 0.85,
            0.028 + this.random() * 0.04,
            1600 + this.random() * 2400,
            0.13,
            this.random() * 0.8 - 0.4
          );
        break;
      case 'rewind':
        this.breath(0, 0.8, 1150, 0.15, 0.2);
        this.tone(132, 0.02, 0.9, 0.042, -0.15, 261);
        break;
      case 'climax':
        // Cloth from the waiting sleeve as the stove changes hands.
        this.breath(0, .44, 770, .065, -.23, .8);
        this.breath(.38, .19, 505, .041, -.34, 1.1);
        break;
    }
    this.effectLevel = 1;
  }

  tick() {
    if (!this.ctx || !this.inAfternoon || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    if (this.room === 2 && t >= this.nextTick) {
      this.breath(0, .035, Math.floor(t) % 2 ? 820 : 1060, .026, .48, 2.1);
      this.nextTick = t + 1;
    }
    if (t >= this.nextCrackle) {
      if (this.room === 0)
        this.breath(0, 0.03 + this.random() * 0.024, 1200 + this.random() * 2200, 0.034, 0.52);
      this.nextCrackle = t + 0.55 + this.random() * 2.9;
    }
    if (t >= this.nextDistant) {
      if (this.room === 0 && !this.birdHeard) {
        this.tone(1790, 0, .13, .012, -.76, 2330);
        this.tone(2100, .18, .16, .010, -.75, 1670);
        this.birdHeard = true;
      } else if (this.room === 1 && this.pressRunning) this.play('press', .55);
      else if (this.room === 2) this.play('harbor', .21);
      this.nextDistant = t + 13 + this.random() * 9;
    }
  }
}
