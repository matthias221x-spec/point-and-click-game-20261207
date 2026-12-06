// Sound, synthesised with WebAudio — no audio files, no network. A click for a step, a
// chime for a find, a low knock for a locked drawer, a warm swell for the lamp catching.
// The context is created on the first gesture, so a silent page load stays silent.

export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }

  function tone(freq, at, dur, type, gain) {
    const ac = ensure();
    if (!ac || muted) return;
    const osc = ac.createOscillator();
    const amp = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(0, ac.currentTime + at);
    amp.gain.linearRampToValueAtTime(gain, ac.currentTime + at + 0.01);
    amp.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + at + dur);
    osc.connect(amp);
    amp.connect(ac.destination);
    osc.start(ac.currentTime + at);
    osc.stop(ac.currentTime + at + dur + 0.05);
  }

  return {
    get muted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    /** Play one named sound; unknown names are ignored, never an error. */
    play(name) {
      if (muted) return;
      if (name === 'click') tone(660, 0, 0.08, 'triangle', 0.12);
      else if (name === 'talk') {
        tone(392, 0, 0.12, 'sine', 0.1);
        tone(523, 0.09, 0.14, 'sine', 0.08);
      } else if (name === 'locked') tone(140, 0, 0.18, 'square', 0.08);
      else if (name === 'unlock') {
        tone(523, 0, 0.1, 'triangle', 0.12);
        tone(659, 0.08, 0.1, 'triangle', 0.12);
        tone(784, 0.16, 0.18, 'triangle', 0.12);
      } else if (name === 'chime') {
        tone(880, 0, 0.2, 'sine', 0.12);
        tone(1174, 0.1, 0.3, 'sine', 0.1);
      } else if (name === 'ignite') {
        tone(262, 0, 0.9, 'sine', 0.12);
        tone(330, 0.08, 0.9, 'sine', 0.1);
        tone(392, 0.16, 0.9, 'sine', 0.1);
        tone(523, 0.24, 0.8, 'sine', 0.08);
      } else if (name === 'begin') {
        tone(330, 0, 0.25, 'sine', 0.1);
        tone(440, 0.14, 0.35, 'sine', 0.1);
      }
    },
  };
}
