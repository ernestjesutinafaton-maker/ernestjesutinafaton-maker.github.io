/* =========================================================================
   Le roi infini · les sons, fabriqués en direct (aucun fichier à télécharger).
   Un pas, une capture, un échec, un boss, la chute. Désactivé tant qu'on n'a pas touché la page.
   ========================================================================= */
export class Sound {
  constructor() { this.ctx = null; this.on = true; }

  #ready() {
    if (!this.on) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.master = this.ctx.createGain(); this.master.gain.value = 0.35; this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") this.ctx.resume();
    return this.ctx;
  }

  #tone(freq, dur, { type = "sine", vol = 0.5, slide = 0, delay = 0 } = {}) {
    const c = this.#ready(); if (!c) return;
    const t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur + 0.05);
  }

  #noise(dur, vol = 0.3, freq = 1800) {
    const c = this.#ready(); if (!c) return;
    const n = Math.floor(c.sampleRate * dur), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = c.createBufferSource(); s.buffer = buf;
    const f = c.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = freq;
    const g = c.createGain(); g.gain.value = vol;
    s.connect(f); f.connect(g); g.connect(this.master); s.start();
  }

  step() { this.#tone(180, 0.09, { type: "triangle", vol: 0.35, slide: -60 }); }
  capture() { this.#noise(0.18, 0.3, 2600); this.#tone(660, 0.25, { type: "triangle", vol: 0.3, delay: 0.05 }); this.#tone(990, 0.3, { type: "sine", vol: 0.25, delay: 0.1 }); }
  bossDown() { this.capture(); this.#tone(110, 0.8, { type: "sawtooth", vol: 0.3, slide: -50 }); this.#tone(220, 0.6, { type: "triangle", vol: 0.3, delay: 0.15 }); this.#tone(440, 0.6, { type: "triangle", vol: 0.3, delay: 0.3 }); }
  check() { this.#tone(330, 0.16, { type: "square", vol: 0.18 }); this.#tone(247, 0.22, { type: "square", vol: 0.18, delay: 0.14 }); }
  hit(kind) {
    if (kind === "laser") { this.#tone(1400, 0.35, { type: "sawtooth", vol: 0.14, slide: -1100 }); }
    else if (kind === "fire") { this.#noise(0.45, 0.28, 900); }
    else if (kind === "magic") { this.#tone(880, 0.5, { type: "sine", vol: 0.2, slide: 400 }); this.#noise(0.2, 0.2, 5000); }
    else { this.#tone(1200, 0.18, { type: "triangle", vol: 0.2, slide: -300 }); this.#noise(0.1, 0.2, 4000); }
  }
  boss() { this.#tone(70, 1.2, { type: "sawtooth", vol: 0.35, slide: -20 }); this.#tone(105, 1.0, { type: "triangle", vol: 0.25, delay: 0.1 }); }
  fall() { this.#tone(400, 1.4, { type: "triangle", vol: 0.3, slide: -340 }); this.#noise(0.9, 0.2, 500); }
  click() { this.#tone(520, 0.06, { type: "triangle", vol: 0.2 }); }
}
