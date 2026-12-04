import type {
  AudioBuffer,
  AudioBufferSourceNode,
  AudioContext,
  GainNode,
} from 'react-native-audio-api';

import { grooveNoise } from './groove-noise';

/**
 * How quickly the sound follows a new speed (s). The speed arrives
 * once a frame (~16 ms); a short glide in between keeps the steps
 * from buzzing.
 */
export const RATE_SMOOTHING = 0.012;
/** The needle lands or leaves this quickly (s): no click, no fade. */
export const NEEDLE_TIME = 0.004;
/** Below this speed the sound fades with it (see `loudnessAt`). */
export const FULL_SPEED = 0.3;

/**
 * A magnetic cartridge makes a voltage proportional to how fast the
 * needle moves through the groove: a slowing record also gets
 * quieter. Above `FULL_SPEED` we keep the level (the music should
 * sound like itself); below it the level falls to 0 with the speed —
 * so a stopped record is silent, not a held sample that clicks off.
 */
export function loudnessAt(rate: number) {
  return Math.min(1, Math.abs(rate) / FULL_SPEED);
}

/**
 * The sound of the record: a decoded track, played by a buffer source
 * at the record's speed. A source can be started only once, so every
 * time the needle lands a new one starts at the needle's place.
 *
 *   source (playbackRate) → motion → needle → volume → speaker
 *
 * `motion` follows the speed (`loudnessAt`), `needle` is 1 in the
 * groove and 0 above it, `volume` is the knob. The groove noise, when
 * it's on, is a looped buffer into `motion` too: it stops with the
 * record and leaves with the needle.
 */
export class Deck {
  private readonly motion: GainNode;
  private readonly needle: GainNode;
  private readonly volume: GainNode;
  private buffer: AudioBuffer | null = null;
  private source: AudioBufferSourceNode | null = null;
  private rate = 0;
  /** Is the needle in the groove (whether or not a source plays)? */
  private inGroove = false;
  /** Counts `load` calls, so only the latest one lands. */
  private loads = 0;
  private noise: AudioBufferSourceNode | null = null;
  private readonly noiseLevel: GainNode;

  constructor(readonly context: AudioContext) {
    this.volume = context.createGain();
    this.volume.connect(context.destination);
    this.needle = context.createGain();
    this.needle.gain.value = 0;
    this.needle.connect(this.volume);
    this.motion = context.createGain();
    this.motion.gain.value = 0;
    this.motion.connect(this.needle);
    this.noiseLevel = context.createGain();
    this.noiseLevel.gain.value = 0;
    this.noiseLevel.connect(this.motion);
  }

  /** The groove noise on or off (made the first time it's wanted). */
  setGrooveNoise(on: boolean) {
    if (on && !this.noise) {
      const { sampleRate } = this.context;
      const buffer = this.context.createBuffer(2, sampleRate * 2, sampleRate);
      // A different hiss in each ear, so it's wide, not in the middle.
      buffer.copyToChannel(grooveNoise(sampleRate, 2, 1), 0);
      buffer.copyToChannel(grooveNoise(sampleRate, 2, 2), 1);
      const noise = this.context.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;
      noise.playbackRate.value = Math.abs(this.rate);
      noise.connect(this.noiseLevel);
      noise.start(this.context.currentTime);
      this.noise = noise;
    }
    this.noiseLevel.gain.setTargetAtTime(
      on ? 1 : 0,
      this.context.currentTime,
      0.05,
    );
  }

  /**
   * Decodes a track (a `require()`d file) and resolves with its
   * length — or with null if another track was asked for meanwhile
   * (a quick second tap on the shelf): the last one asked wins.
   */
  async load(file: number) {
    this.lift();
    this.buffer = null;
    const ticket = ++this.loads;
    const buffer = await this.context.decodeAudioData(file);
    if (ticket !== this.loads) return null;
    this.buffer = buffer;
    return buffer.duration;
  }

  get loaded() {
    return this.buffer !== null;
  }

  /** The needle lands at `position` (s): the music starts there. */
  drop(position: number) {
    if (!this.buffer) return;
    this.inGroove = true;
    this.start(position);
    const now = this.context.currentTime;
    this.needle.gain.cancelScheduledValues(now);
    this.needle.gain.setTargetAtTime(1, now, NEEDLE_TIME);
    if (this.context.state === 'suspended') this.context.resume();
  }

  /** A new source at `position` (s), at the current rate. */
  private start(position: number) {
    if (!this.buffer) return;
    this.stopSource();
    const source = this.context.createBufferSource();
    source.buffer = this.buffer;
    source.playbackRate.value = this.rate;
    source.connect(this.motion);
    // The source goes quiet at either end of the track: forget it.
    source.onended = () => {
      if (this.source === source) this.source = null;
    };
    source.start(this.context.currentTime, position);
    this.source = source;
  }

  /** The needle leaves the record: silence, and the source goes. */
  lift() {
    this.inGroove = false;
    const now = this.context.currentTime;
    this.needle.gain.cancelScheduledValues(now);
    this.needle.gain.setTargetAtTime(0, now, NEEDLE_TIME);
    this.stopSource(now + NEEDLE_TIME * 6);
  }

  /** Is a source playing (the needle is in the groove)? */
  get playing() {
    return this.source !== null;
  }

  /**
   * The record's speed, every frame it changes: the sound plays at
   * it. Faster is higher, slower is lower, 0 is silence, below 0 is
   * backwards. `position` is where the needle is: a source that ran
   * off either end of the track (pulled back past the start, say)
   * starts again there once the record moves.
   */
  follow(rate: number, position: number) {
    this.rate = rate;
    const now = this.context.currentTime;
    this.motion.gain.setTargetAtTime(loudnessAt(rate), now, RATE_SMOOTHING);
    // A slower groove hisses lower; backwards hisses the same.
    this.noise?.playbackRate.setTargetAtTime(
      Math.abs(rate),
      now,
      RATE_SMOOTHING,
    );
    if (!this.source) {
      if (this.inGroove && rate !== 0) this.start(position);
      return;
    }
    this.source.playbackRate.setTargetAtTime(rate, now, RATE_SMOOTHING);
  }

  /** The volume knob, 0 … 1, heard as even steps (a squared curve). */
  setVolume(level: number) {
    const gain = level * level;
    this.volume.gain.setTargetAtTime(gain, this.context.currentTime, 0.02);
  }

  private stopSource(when = this.context.currentTime) {
    const source = this.source;
    if (!source) return;
    this.source = null;
    source.onended = null;
    source.stop(when);
  }
}
