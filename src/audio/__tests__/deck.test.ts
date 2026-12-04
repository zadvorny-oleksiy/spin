import type { AudioContext } from 'react-native-audio-api';

import { FakeContext } from '@/test/fake-audio';

import {
  Deck,
  FULL_SPEED,
  loudnessAt,
  NEEDLE_TIME,
  RATE_SMOOTHING,
} from '../deck';

function setUp() {
  const context = new FakeContext();
  const deck = new Deck(context as unknown as AudioContext);
  return { context, deck };
}

describe('the deck', () => {
  it('wires motion → needle → volume → speaker, silent at first', () => {
    const { context } = setUp();
    const [volume, needle, motion] = context.gains;
    expect(volume.outputs).toEqual([context.destination]);
    expect(needle.outputs).toEqual([volume]);
    expect(motion.outputs).toEqual([needle]);
    expect(needle.gain.value).toBe(0);
    expect(motion.gain.value).toBe(0);
  });

  it('decodes a track and reports its length', async () => {
    const { context, deck } = setUp();
    expect(await deck.load(42)).toBe(188);
    expect(context.decoded).toEqual([42]);
    expect(deck.loaded).toBe(true);
  });

  it('keeps only the last of two quick loads', async () => {
    const { context, deck } = setUp();
    const first = deck.load(1);
    const second = deck.load(2);
    expect(await first).toBeNull();
    expect(await second).toBe(188);
    expect(context.decoded).toEqual([1, 2]);
  });

  it('starts a source at the needle and opens the needle', async () => {
    const { context, deck } = setUp();
    await deck.load(1);
    context.currentTime = 5;
    deck.follow(1, 0);
    deck.drop(30);
    const [source] = context.sources;
    expect(source.startedAt).toEqual([5, 30]);
    expect(source.playbackRate.value).toBe(1);
    expect(source.outputs).toEqual([context.gains[2]]);
    expect(context.gains[1].gain.last()).toEqual([
      'setTargetAtTime',
      1,
      5,
      NEEDLE_TIME,
    ]);
    expect(deck.playing).toBe(true);
  });

  it('plays nothing before a track is loaded', () => {
    const { context, deck } = setUp();
    deck.drop(0);
    expect(context.sources).toHaveLength(0);
  });

  it('follows the record speed with a short glide', async () => {
    const { context, deck } = setUp();
    await deck.load(1);
    deck.drop(0);
    context.currentTime = 2;
    deck.follow(-0.5, 0);
    expect(context.sources[0].playbackRate.last()).toEqual([
      'setTargetAtTime',
      -0.5,
      2,
      RATE_SMOOTHING,
    ]);
  });

  it('gets quieter with the speed, down to silence at a standstill', () => {
    const { context, deck } = setUp();
    const motion = context.gains[2];
    deck.follow(0, 0);
    expect(motion.gain.last()?.[1]).toBe(0);
    deck.follow(FULL_SPEED / 2, 0);
    expect(motion.gain.last()?.[1]).toBeCloseTo(0.5);
    deck.follow(-1, 0);
    expect(motion.gain.last()?.[1]).toBe(1);
  });

  it('lifts: closes the needle and stops the source a moment later', async () => {
    const { context, deck } = setUp();
    await deck.load(1);
    deck.drop(0);
    context.currentTime = 3;
    deck.lift();
    expect(context.gains[1].gain.last()?.[1]).toBe(0);
    expect(context.sources[0].stoppedAt).toBeGreaterThan(3);
    expect(deck.playing).toBe(false);
  });

  it('starts a new source each time the needle lands', async () => {
    const { context, deck } = setUp();
    await deck.load(1);
    deck.drop(0);
    deck.drop(60);
    expect(context.sources).toHaveLength(2);
    expect(context.sources[0].stoppedAt).toBeGreaterThanOrEqual(0);
    expect(context.sources[1].startedAt[1]).toBe(60);
  });

  it('forgets a source that ran off the end of the track', async () => {
    const { context, deck } = setUp();
    await deck.load(1);
    deck.drop(180);
    context.sources[0].end();
    expect(deck.playing).toBe(false);
  });

  it('starts again where the needle is once the record moves', async () => {
    const { context, deck } = setUp();
    await deck.load(1);
    deck.drop(0.2);
    context.sources[0].end(); // pulled back past the start
    deck.follow(0, 0);
    expect(context.sources).toHaveLength(1);
    deck.follow(0.4, 0.01);
    expect(context.sources).toHaveLength(2);
    expect(context.sources[1].startedAt[1]).toBe(0.01);
    expect(context.sources[1].playbackRate.value).toBe(0.4);
  });

  it('starts nothing while the needle is up', async () => {
    const { context, deck } = setUp();
    await deck.load(1);
    deck.follow(1, 10);
    expect(context.sources).toHaveLength(0);
  });

  it('makes the groove noise the first time, into the motion gain', () => {
    const { context, deck } = setUp();
    const [, , motion, level] = context.gains;
    expect(level.outputs).toEqual([motion]);
    deck.setGrooveNoise(true);
    deck.setGrooveNoise(false);
    deck.setGrooveNoise(true);
    expect(context.sources).toHaveLength(1);
    const [noise] = context.sources;
    expect(noise.loop).toBe(true);
    expect(noise.outputs).toEqual([level]);
    expect(context.buffers[0].numberOfChannels).toBe(2);
    expect(level.gain.last()?.[1]).toBe(1);
  });

  it('turns the groove noise down to silence when off', () => {
    const { context, deck } = setUp();
    deck.setGrooveNoise(true);
    deck.setGrooveNoise(false);
    expect(context.gains[3].gain.last()?.[1]).toBe(0);
  });

  it('plays the noise at the record speed, forwards either way', () => {
    const { context, deck } = setUp();
    deck.setGrooveNoise(true);
    deck.follow(-0.5, 10);
    expect(context.sources[0].playbackRate.last()?.[1]).toBe(0.5);
  });

  it('turns the volume knob into even steps', () => {
    const { context, deck } = setUp();
    deck.setVolume(0.5);
    expect(context.gains[0].gain.last()?.[1]).toBeCloseTo(0.25);
  });
});

describe('loudnessAt', () => {
  it('is full at speed, either way, and falls to 0 with the speed', () => {
    expect(loudnessAt(1)).toBe(1);
    expect(loudnessAt(1.35)).toBe(1);
    expect(loudnessAt(-0.8)).toBe(1);
    expect(loudnessAt(0)).toBe(0);
    expect(loudnessAt(FULL_SPEED / 4)).toBeCloseTo(0.25);
  });
});
