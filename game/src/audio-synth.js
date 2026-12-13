// All sound is synthesised with WebAudio: water plops, the reel's ratchet,
// a rising creak as tension climbs, splashes, and a soft evening pad.
// Nothing loads over the network and every cue has a mute (M).

export function makeAudioSynth() {
  let ctx = null;
  let master = null;
  let muted = false;
  let creakOsc = null;
  let creakGain = null;

  function ensureContext() {
    if (ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try { ctx = new AC(); } catch { return false; }
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
    startEveningPad();
    return true;
  }

  function tone(freq, dur, type, vol, slideTo) {
    if (!ensureContext() || muted) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(gain).connect(master);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  }

  function noiseBurst(dur, vol, lowpass) {
    if (!ensureContext() || muted) return;
    const len = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass || 900;
    const gain = ctx.createGain();
    gain.gain.value = vol;
    src.connect(filter).connect(gain).connect(master);
    src.start();
  }

  function startEveningPad() {
    const notes = [220, 261.6, 329.6, 392];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      gain.gain.value = 0.012;
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 0.07 + i * 0.03;
      lfoGain.gain.value = 0.006;
      lfo.connect(lfoGain).connect(gain.gain);
      osc.connect(gain).connect(master);
      osc.start();
      lfo.start();
    });
  }

  return {
    unlock() { if (ensureContext() && ctx.state === 'suspended') ctx.resume(); },
    toggleMute() { muted = !muted; if (master) master.gain.value = muted ? 0 : 0.5; return muted; },
    isMuted() { return muted; },
    castWhoosh() { noiseBurst(0.35, 0.16, 1600); },
    plop() { tone(420, 0.18, 'sine', 0.22, 140); noiseBurst(0.12, 0.08, 700); },
    nibble() { tone(880, 0.07, 'sine', 0.1, 660); },
    bite() { tone(1180, 0.16, 'square', 0.12, 1560); noiseBurst(0.2, 0.14, 1200); },
    hookSet() { tone(300, 0.2, 'triangle', 0.24, 720); },
    reelTick() { tone(1500 + Math.random() * 300, 0.03, 'square', 0.035); },
    splash(big) { noiseBurst(big ? 0.5 : 0.25, big ? 0.3 : 0.16, 800); },
    snap() { tone(1800, 0.3, 'sawtooth', 0.2, 200); noiseBurst(0.3, 0.2, 2400); },
    escape() { tone(520, 0.4, 'sine', 0.16, 240); },
    coin() { tone(1320, 0.12, 'sine', 0.16); setTimeout(() => tone(1760, 0.22, 'sine', 0.16), 90); },
    buy() { tone(880, 0.12, 'triangle', 0.18); setTimeout(() => tone(1174, 0.2, 'triangle', 0.18), 100); },
    fanfare(rare) {
      const base = rare ? [659, 880, 1174, 1568] : [523, 659, 784];
      base.forEach((freq, i) => setTimeout(() => tone(freq, 0.32, 'triangle', 0.2), i * 110));
    },
    setTensionCreak(tension) {
      if (!ensureContext()) return;
      if (tension > 55 && !muted) {
        if (!creakOsc) {
          creakOsc = ctx.createOscillator();
          creakGain = ctx.createGain();
          creakOsc.type = 'sawtooth';
          creakGain.gain.value = 0.0;
          creakOsc.connect(creakGain).connect(master);
          creakOsc.start();
        }
        creakOsc.frequency.value = 70 + tension * 1.6;
        creakGain.gain.value = Math.min(0.05, (tension - 55) / 900);
      } else if (creakGain) {
        creakGain.gain.value = 0;
      }
    },
  };
}
