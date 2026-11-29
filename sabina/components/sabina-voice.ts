// Sabina's voice: natural streamed speech from the server (24 kHz PCM over SSE), played through
// an analyser so her body, glow and "voice monitor" follow it. Never substitutes a device voice.
//
// Auto-play: browsers only allow sound after the visitor's first tap/click/key on the page
// (or straight away for sites they use often). The audio engine is created at once, the
// greeting is downloaded ahead of time, and `autoplayReady()` / `unlock()` let the assistant
// speak the moment sound is permitted — with no dedicated "play" button.
import type { SabinaLang } from "./sabina-brain";

const SPEECH_URL = "/api/public/sabina-tts";
const RATE = 24000;
const CACHE_PREFIX = "sab-pcm:";

export function speakableText(md: string, max = 650): string {
  let t = String(md)
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/https?:\/\/\S+/g, "")
    .replace(/[*_#>`~]/g, "")
    .replace(/^\s*[-•]\s+/gm, "")
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, "")
    .replace(/\u200D|\uFE0F/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (t.length > max) {
    const cut = t.slice(0, max);
    const end = Math.max(
      cut.lastIndexOf("."),
      cut.lastIndexOf("؟"),
      cut.lastIndexOf("!"),
      cut.lastIndexOf("،"),
      cut.lastIndexOf("?"),
    );
    t = end > max * 0.5 ? cut.slice(0, end + 1) : cut;
  }
  return t;
}

function toBase64(bytes: Uint8Array): string {
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000)
    s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}
function fromBase64(b64: string): Uint8Array {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
function pcmToFloat(bytes: Uint8Array): Float32Array {
  const usable = bytes.length - (bytes.length % 2);
  const view = new DataView(bytes.buffer, bytes.byteOffset, usable);
  const out = new Float32Array(usable / 2);
  for (let i = 0; i < out.length; i++) out[i] = view.getInt16(i * 2, true) / 32768;
  return out;
}

/** Reads the speech SSE stream and hands every PCM chunk to `onChunk`. Returns all bytes. */
async function readSpeech(
  res: Response,
  onChunk: (bytes: Uint8Array) => void,
): Promise<{ bytes: Uint8Array; done: boolean }> {
  if (!res.body) return { bytes: new Uint8Array(0), done: false };
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  const parts: Uint8Array[] = [];
  let total = 0;
  let buf = "";
  let done = false;
  try {
    while (true) {
      const next = await reader.read();
      if (next.done) break;
      buf += next.value;
      let idx: number;
      while ((idx = buf.indexOf("\n\n")) >= 0) {
        const block = buf.slice(0, idx);
        buf = buf.slice(idx + 2);
        for (const line of block.split("\n")) {
          if (!line.startsWith("data:")) continue;
          const raw = line.slice(5).trim();
          if (!raw || raw === "[DONE]") continue;
          const ev = JSON.parse(raw) as { type?: string; audio?: string; error?: unknown };
          if (ev.type === "error" || ev.error) throw new Error("speech error");
          if (ev.type === "speech.audio.done") done = true;
          else if (ev.type === "speech.audio.delta" && ev.audio) {
            const b = fromBase64(ev.audio);
            parts.push(b);
            total += b.length;
            onChunk(b);
          }
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
  const bytes = new Uint8Array(total);
  let o = 0;
  for (const p of parts) {
    bytes.set(p, o);
    o += p.length;
  }
  return { bytes, done };
}

export class SabinaVoice {
  private ctx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private data: Uint8Array<ArrayBuffer> | null = null;
  private sources = new Set<AudioBufferSourceNode>();
  private abort: AbortController | null = null;
  private gen = 0;
  private speaking = false;
  private warmed = false;
  private prepared = new Map<string, Promise<Float32Array | null>>();
  onTalk: (talking: boolean) => void = () => {};
  onError: (failed: boolean) => void = () => {};

  /** Builds the audio engine (allowed any time; it may start "suspended" until a gesture). */
  private ensure(): AudioContext | null {
    if (this.ctx) return this.ctx;
    try {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC({ sampleRate: RATE, latencyHint: "interactive" });
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 512;
      this.analyser.smoothingTimeConstant = 0.55;
      this.analyser.connect(this.ctx.destination);
      this.data = new Uint8Array(new ArrayBuffer(this.analyser.fftSize));
    } catch {
      this.ctx = null;
    }
    return this.ctx;
  }

  /** True once the browser lets this page play sound. */
  get unlocked(): boolean {
    return this.ctx?.state === "running";
  }

  /** True while she is speaking (or about to). */
  get busy(): boolean {
    return this.speaking;
  }

  /**
   * Tries to start sound without any gesture. Works when the browser already trusts the site
   * (returning visitors, or after any earlier click during this visit). Never throws.
   */
  async autoplayReady(timeoutMs = 350): Promise<boolean> {
    const ctx = this.ensure();
    if (!ctx) return false;
    if (ctx.state === "running") return true;
    try {
      await Promise.race([ctx.resume(), new Promise((r) => setTimeout(r, timeoutMs))]);
    } catch {
      /* blocked */
    }
    return (ctx.state as string) === "running";
  }

  /** Call inside a tap/click/key handler: the browser then allows sound for the whole visit. */
  unlock() {
    const ctx = this.ensure();
    if (!ctx) return;
    try {
      if (ctx.state !== "running") void ctx.resume();
      if (!this.warmed) {
        // iOS Safari only opens the audio route after something actually plays in the gesture.
        const b = ctx.createBuffer(1, 1, RATE);
        const s = ctx.createBufferSource();
        s.buffer = b;
        s.connect(ctx.destination);
        s.start(0);
        this.warmed = true;
      }
    } catch {
      /* audio not available */
    }
  }

  /** Downloads a line ahead of time so it starts instantly when spoken (kept for this visit). */
  prefetch(markdown: string, lang: SabinaLang): Promise<Float32Array | null> {
    const text = speakableText(markdown);
    const k = `${lang}|${text}`;
    const have = this.prepared.get(k);
    if (have) return have;
    const p = (async () => {
      try {
        const cached = sessionStorage.getItem(CACHE_PREFIX + k);
        if (cached) return pcmToFloat(fromBase64(cached));
      } catch {
        /* storage blocked */
      }
      try {
        const res = await fetch(SPEECH_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text, lang }),
        });
        if (!res.ok) return null;
        const { bytes, done } = await readSpeech(res, () => {});
        if (!done || bytes.length < 2000) return null;
        try {
          if (bytes.length < 1_600_000) sessionStorage.setItem(CACHE_PREFIX + k, toBase64(bytes));
        } catch {
          /* storage full */
        }
        return pcmToFloat(bytes);
      } catch {
        return null;
      }
    })();
    this.prepared.set(k, p);
    void p.then((v) => {
      if (!v) this.prepared.delete(k);
    });
    return p;
  }

  /** Current loudness 0..1 — drives her talking body, heartbeat glow and voice monitor. */
  level(): number {
    if (!this.analyser || !this.data || this.sources.size === 0) return 0;
    this.analyser.getByteTimeDomainData(this.data);
    let sum = 0;
    for (let i = 0; i < this.data.length; i++) {
      const v = ((this.data[i] ?? 128) - 128) / 128;
      sum += v * v;
    }
    return Math.min(1, Math.sqrt(sum / this.data.length) * 4.2);
  }

  stop() {
    this.gen++;
    try {
      if (typeof window !== "undefined" && window.speechSynthesis) window.speechSynthesis.cancel();
    } catch {
      /* unsupported */
    }
    this.abort?.abort();
    this.abort = null;
    for (const s of this.sources) {
      try {
        s.stop();
      } catch {
        /* already stopped */
      }
    }
    this.sources.clear();
    this.speaking = false;
    this.onTalk(false);
  }

  /** Speaks the text; resolves when finished (true) or interrupted/failed (false). */
  async speak(markdown: string, lang: SabinaLang): Promise<boolean> {
    const text = speakableText(markdown);
    this.stop();
    if (!text) return false;
    const my = this.gen;
    this.speaking = true;
    this.onError(false);
    this.unlock();
    let ok = false;
    let played = false;
    const ready = this.prepared.get(`${lang}|${text}`);
    if (ready) {
      const samples = await ready;
      if (my !== this.gen) return false;
      if (samples) {
        played = true;
        ok = await this.playSamples(samples, my);
      }
    }
    if (!ok && !played && my === this.gen)
      ok = await this.streamNatural(text, lang, my).catch(() => false);
    if (!ok && my === this.gen) ok = await this.speakWithDevice(text, lang, my);
    if (my === this.gen) {
      this.speaking = false;
      this.onTalk(false);
      if (!ok) this.onError(true);
    }
    return ok;
  }

  private schedule(samples: Float32Array, at: number, my: number): Promise<void> | null {
    const ctx = this.ctx;
    const analyser = this.analyser;
    if (!ctx || !analyser || !samples.length || my !== this.gen) return null;
    const buffer = ctx.createBuffer(1, samples.length, RATE);
    buffer.copyToChannel(samples as Float32Array<ArrayBuffer>, 0);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.connect(analyser);
    this.sources.add(src);
    const p = new Promise<void>((resolve) => {
      src.onended = () => {
        this.sources.delete(src);
        resolve();
      };
    });
    src.start(at);
    return p;
  }

  private async playSamples(samples: Float32Array, my: number): Promise<boolean> {
    const ctx = this.ctx;
    if (!ctx) return false;
    if (ctx.state !== "running") {
      try {
        await Promise.race([ctx.resume(), new Promise((r) => setTimeout(r, 400))]);
      } catch {
        /* blocked */
      }
      if ((ctx.state as string) !== "running") return false;
    }
    const p = this.schedule(samples, ctx.currentTime + 0.04, my);
    if (!p) return false;
    this.onTalk(true);
    await p;
    if (my === this.gen) this.onTalk(false);
    return my === this.gen;
  }

  private async streamNatural(text: string, lang: SabinaLang, my: number): Promise<boolean> {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== "running") return false;
    const controller = new AbortController();
    this.abort = controller;
    const res = await fetch(SPEECH_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, lang }),
      signal: controller.signal,
    });
    if (!res.ok || !res.body || my !== this.gen) return false;

    let playhead = 0;
    let pending = new Uint8Array(0);
    let started = false;
    let last: Promise<void> = Promise.resolve();
    const { bytes, done } = await readSpeech(res, (incoming) => {
      const merged = new Uint8Array(pending.length + incoming.length);
      merged.set(pending);
      merged.set(incoming, pending.length);
      const usable = merged.length - (merged.length % 2);
      pending = merged.slice(usable);
      const samples = pcmToFloat(merged.subarray(0, usable));
      playhead = Math.max(playhead, ctx.currentTime + 0.06);
      const p = this.schedule(samples, playhead, my);
      if (!p) return;
      last = p;
      playhead += samples.length / RATE;
      if (!started) {
        started = true;
        this.onTalk(true);
      }
    });
    if (done && bytes.length > 2000) {
      // keep it so "hear again" replays instantly
      const k = `${lang}|${text}`;
      if (!this.prepared.has(k)) this.prepared.set(k, Promise.resolve(pcmToFloat(bytes)));
    }
    if (!started || my !== this.gen) return false;
    await last;
    while (this.sources.size > 0 && my === this.gen) await new Promise((r) => setTimeout(r, 80));
    if (my === this.gen) this.onTalk(false);
    return done && my === this.gen;
  }

  // Fallback when the natural voice service is unreachable (e.g. local copy): the device's built-in voice.
  private speakWithDevice(text: string, lang: SabinaLang, my: number): Promise<boolean> {
    if (typeof window === "undefined" || !window.speechSynthesis) return Promise.resolve(false);
    const synth = window.speechSynthesis;
    const code = lang === "ar" ? "ar" : "en";
    const voice = synth.getVoices().find((v) => v.lang.toLowerCase().startsWith(code));
    return new Promise((resolve) => {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang === "ar" ? "ar-SA" : "en-US";
      if (voice) u.voice = voice;
      u.rate = 1;
      u.onstart = () => my === this.gen && this.onTalk(true);
      u.onend = () => {
        if (my === this.gen) this.onTalk(false);
        resolve(my === this.gen);
      };
      u.onerror = () => resolve(false);
      synth.cancel();
      synth.speak(u);
    });
  }
}
