// Tiny WebAudio bleeps for Sunpatch Garden — no audio files, everything is
// synthesised. The context is created on the first user gesture, as browsers
// require, and stays silent until then.

export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();
      } catch {
        return null;
      }
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  /** A short tone: frequency glides from `from` to `to` over `dur` seconds. */
  function tone(from, to, dur, type, volume, delay = 0) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, t0);
    if (to !== from) osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), t0 + dur);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(volume, t0 + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  /** A soft noise burst, for water. */
  function noise(dur, volume, delay = 0) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime + delay;
    const len = Math.max(1, Math.floor(ac.sampleRate * dur));
    const buffer = ac.createBuffer(1, len, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buffer;
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1200;
    const gain = ac.createGain();
    gain.gain.setValueAtTime(volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter).connect(gain).connect(ac.destination);
    src.start(t0);
  }

  return {
    unlock() { ensure(); },
    get muted() { return muted; },
    toggleMute() { muted = !muted; return muted; },
    plant() { tone(520, 340, 0.12, 'sine', 0.18); tone(780, 780, 0.08, 'sine', 0.1, 0.05); },
    water() { noise(0.35, 0.22); tone(300, 180, 0.3, 'sine', 0.06); },
    harvest() { tone(660, 660, 0.1, 'triangle', 0.16); tone(880, 880, 0.12, 'triangle', 0.16, 0.09); tone(1320, 1320, 0.18, 'triangle', 0.14, 0.18); },
    coin() { tone(990, 1320, 0.12, 'square', 0.05); },
    denied() { tone(180, 140, 0.15, 'sawtooth', 0.07); },
    buy() { tone(440, 660, 0.1, 'triangle', 0.12); },
    dayEnd() { tone(523, 523, 0.14, 'triangle', 0.14); tone(659, 659, 0.14, 'triangle', 0.14, 0.13); tone(784, 784, 0.22, 'triangle', 0.14, 0.26); },
    season() { tone(523, 523, 0.16, 'triangle', 0.14); tone(659, 659, 0.16, 'triangle', 0.14, 0.15); tone(784, 784, 0.16, 'triangle', 0.14, 0.3); tone(1047, 1047, 0.3, 'triangle', 0.14, 0.45); },
  };
}
