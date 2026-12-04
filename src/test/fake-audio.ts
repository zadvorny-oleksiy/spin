/**
 * A pretend audio context: nodes remember how they were wired and
 * params remember every automation call, so tests can read them.
 */
export type Call = [string, ...number[]];

export class FakeParam {
  calls: Call[] = [];
  constructor(public value = 0) {}
  setValueAtTime(value: number, time: number) {
    this.calls.push(['setValueAtTime', value, time]);
  }
  setTargetAtTime(value: number, time: number, timeConstant: number) {
    this.calls.push(['setTargetAtTime', value, time, timeConstant]);
  }
  linearRampToValueAtTime(value: number, time: number) {
    this.calls.push(['linearRampToValueAtTime', value, time]);
  }
  cancelScheduledValues(time: number) {
    this.calls.push(['cancelScheduledValues', time]);
  }
  last() {
    return this.calls[this.calls.length - 1];
  }
}

export class FakeNode {
  outputs: (FakeNode | FakeParam)[] = [];
  disconnected = false;
  constructor(readonly kind: string) {}
  connect(target: FakeNode | FakeParam) {
    this.outputs.push(target);
  }
  disconnect() {
    this.disconnected = true;
    this.outputs = [];
  }
}

export class FakeGain extends FakeNode {
  gain = new FakeParam(1);
  constructor() {
    super('gain');
  }
}

export class FakeBuffer {
  channels: Float32Array[];
  constructor(
    readonly numberOfChannels: number,
    readonly length: number,
    readonly sampleRate: number,
  ) {
    this.channels = Array.from(
      { length: numberOfChannels },
      () => new Float32Array(length),
    );
  }
  get duration() {
    return this.length / this.sampleRate;
  }
  getChannelData(channel: number) {
    return this.channels[channel];
  }
  copyToChannel(source: Float32Array, channel: number) {
    this.channels[channel].set(source);
  }
}

export class FakeSource extends FakeNode {
  buffer: FakeBuffer | null = null;
  loop = false;
  playbackRate = new FakeParam(1);
  startedAt: number[] = [];
  stoppedAt = -1;
  onended: (() => void) | null = null;
  constructor() {
    super('source');
  }
  start(when = 0, offset = 0) {
    this.startedAt = [when, offset];
  }
  stop(when = 0) {
    this.stoppedAt = when;
  }
  /** What the native node does at the end of the buffer. */
  end() {
    this.onended?.();
  }
}

export class FakeContext {
  currentTime = 0;
  sampleRate = 48000;
  state = 'running';
  gains: FakeGain[] = [];
  sources: FakeSource[] = [];
  buffers: FakeBuffer[] = [];
  decoded: unknown[] = [];
  destination = new FakeNode('destination');
  createGain() {
    const node = new FakeGain();
    this.gains.push(node);
    return node;
  }
  createBufferSource() {
    const node = new FakeSource();
    this.sources.push(node);
    return node;
  }
  createBuffer(channels: number, length: number, sampleRate: number) {
    const buffer = new FakeBuffer(channels, length, sampleRate);
    this.buffers.push(buffer);
    return buffer;
  }
  async decodeAudioData(input: unknown) {
    this.decoded.push(input);
    // Three minutes and eight seconds, like Night Rain.
    return new FakeBuffer(2, 188 * this.sampleRate, this.sampleRate);
  }
  resume() {
    this.state = 'running';
  }
}
