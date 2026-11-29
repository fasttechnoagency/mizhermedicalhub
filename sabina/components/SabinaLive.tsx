// Sabina "live" body: two real filmed loops (idle + talking) shot on green screen, keyed out in
// real time with WebGL so she stands on the page with soft hair edges and no green spill.
//
// Motion quality:
// - Both loops are pre-cut to be seamless (no jump when a clip restarts).
// - Silence <-> speech switches use a pose-matching map (sabina-motion.ts): the other clip is
//   seeked to the frame whose pose and motion best match the current frame, and only then
//   cross-faded in, so the hands/head never "ghost" or jump.
// - Speech is driven by her actual voice: the talk clip's speed follows loudness with an
//   attack/release envelope, short pauses slow her down instead of cutting back to idle.
// - The entrance/exit "scan" is rendered in the shader: a noisy glowing scan line builds her
//   up from the feet (and dissolves her on exit), with holographic scan-lines just behind it.
// - A cyan rim light on her silhouette edge breathes with her voice.
import { useEffect, useRef } from "react";
import { SABINA_MOTION } from "./sabina-motion";

const V = "6";
const SRC = {
  idle: [`/sabina/sabina-idle.webm?v=${V}`, `/sabina/sabina-idle.mp4?v=${V}`],
  talk: [`/sabina/sabina-talk.webm?v=${V}`, `/sabina/sabina-talk.mp4?v=${V}`],
} as const;

export type SabinaLiveStage = "idle" | "hidden" | "entering" | "on" | "leaving";

const VS = `attribute vec2 p;varying vec2 uv;void main(){uv=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}`;
// Chroma key in YCbCr against the clip's own backdrop colour, soft matte + light edge erosion
// for hair, despill, voice-reactive rim light and the in-shader scan reveal.
const FS = `precision mediump float;varying vec2 uv;
uniform sampler2D a;uniform sampler2D b;uniform float m;uniform vec2 px;
uniform float rev;uniform float amp;uniform float tm;uniform float hov;
vec3 ycc(vec3 c){return vec3(.299*c.r+.587*c.g+.114*c.b,-.169*c.r-.331*c.g+.5*c.b,.5*c.r-.419*c.g-.081*c.b);}
float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float mt(sampler2D t,vec2 q,vec2 kb){return smoothstep(.085,.2,distance(ycc(texture2D(t,q).rgb).yz,kb));}
vec4 key(sampler2D t,vec2 uv){
vec3 bg=(texture2D(t,vec2(.03,.02)).rgb+texture2D(t,vec2(.97,.02)).rgb)*.5;vec2 kb=ycc(bg).yz;
vec4 c=texture2D(t,uv);float al=smoothstep(.085,.2,distance(ycc(c.rgb).yz,kb));
float n=(mt(t,uv+vec2(px.x,0.),kb)+mt(t,uv-vec2(px.x,0.),kb)+mt(t,uv+vec2(0.,px.y),kb)+mt(t,uv-vec2(0.,px.y),kb))*.25;
float edge=clamp(al*(1.-n)*1.5,0.,1.);
al=mix(al,al*n,.45);
float sp=c.g-max(c.r,c.b);if(sp>0.){c.g-=sp*(1.-al*.35);c.rgb+=sp*.18;}
c.rgb=clamp((c.rgb-.5)*1.04+.5,0.,1.);
c.rgb+=vec3(.25,.85,.9)*edge*(.18+amp*.9+hov*.25);
return vec4(clamp(c.rgb,0.,1.),al);}
void main(){
vec2 q=uv;
vec4 c=mix(key(a,q),key(b,q),m);
float yb=1.-uv.y;
float line=rev*1.08-.04+(vn(vec2(uv.x*22.,tm*1.7))-.5)*.035;
float vis=smoothstep(line+.004,line-.006,yb);
float band=exp(-abs(yb-line)*95.);
float holo=smoothstep(.16,0.,line-yb)*step(rev,.999);
float sl=.6+.4*step(.5,fract(uv.y*240.-tm*6.));
vec3 cy=vec3(.35,.92,1.);
vec3 rgb=mix(c.rgb,cy*(.55+.45*dot(c.rgb,vec3(.33)))*sl,holo*.75);
rgb+=cy*band*1.4;
float alpha=c.a*vis;
alpha=max(alpha,band*c.a*.9);
gl_FragColor=vec4(clamp(rgb,0.,1.)*alpha,alpha);}`;

type Props = {
  talking: boolean;
  level: () => number;
  stage: SabinaLiveStage;
  hover?: boolean;
  onReady: (ok: boolean) => void;
};

function makeVideo(srcs: readonly string[]) {
  const v = document.createElement("video");
  v.muted = true;
  v.defaultMuted = true;
  v.loop = true;
  v.playsInline = true;
  v.preload = "auto";
  v.crossOrigin = "anonymous";
  v.setAttribute("playsinline", "");
  v.setAttribute("muted", "");
  for (const s of srcs) {
    const el = document.createElement("source");
    el.src = s;
    el.type = s.includes(".webm") ? "video/webm" : "video/mp4";
    v.appendChild(el);
  }
  return v;
}

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const smooth = (t: number) => t * t * (3 - 2 * t);
// Matches the CSS beam: it rises over the figure box; the canvas is 115% tall, 4.5% below it.
const toCanvas = (g: number) => (g + 0.045) / 1.15;

type VFC = HTMLVideoElement & {
  requestVideoFrameCallback?: (cb: () => void) => number;
  cancelVideoFrameCallback?: (id: number) => void;
};

export function SabinaLive({ talking, level, stage, hover = false, onReady }: Props) {
  const cvRef = useRef<HTMLCanvasElement>(null);
  const talkingRef = useRef(talking);
  talkingRef.current = talking;
  const levelRef = useRef(level);
  levelRef.current = level;
  const readyRef = useRef(onReady);
  readyRef.current = onReady;
  const hoverRef = useRef(hover);
  hoverRef.current = hover;
  const stageRef = useRef<{ stage: SabinaLiveStage; at: number }>({ stage, at: 0 });
  if (stageRef.current.stage !== stage) {
    stageRef.current = {
      stage,
      at: typeof performance !== "undefined" ? performance.now() : 0,
    };
  }

  useEffect(() => {
    const cv = cvRef.current;
    if (!cv) return;
    const gl = cv.getContext("webgl", {
      premultipliedAlpha: true,
      alpha: true,
      antialias: false,
      powerPreference: "low-power",
    });
    if (!gl) {
      readyRef.current(false);
      return;
    }
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
        console.warn("[sabina] shader:", gl.getShaderInfoLog(s));
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.warn("[sabina] live body unavailable:", gl.getProgramInfoLog(prog));
      readyRef.current(false);
      return;
    }
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const tex = [0, 1].map((i) => {
      const t = gl.createTexture()!;
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      return t;
    });
    gl.uniform1i(gl.getUniformLocation(prog, "a"), 0);
    gl.uniform1i(gl.getUniformLocation(prog, "b"), 1);
    const U = {
      m: gl.getUniformLocation(prog, "m"),
      px: gl.getUniformLocation(prog, "px"),
      rev: gl.getUniformLocation(prog, "rev"),
      amp: gl.getUniformLocation(prog, "amp"),
      tm: gl.getUniformLocation(prog, "tm"),
      hov: gl.getUniformLocation(prog, "hov"),
    };

    const idle = makeVideo(SRC.idle) as VFC;
    const talk = makeVideo(SRC.talk) as VFC;
    let alive = true;
    let ready = false;
    let failed = false;
    const fail = () => {
      if (failed || ready) return;
      failed = true;
      readyRef.current(false);
    };
    idle.addEventListener("error", fail, true);
    talk.addEventListener("error", fail, true);
    const failTimer = setTimeout(fail, 12000);
    void idle.play().catch(() => {});
    talk.load();

    // Only re-upload a texture when its video actually produced a new frame.
    const dirty = [true, true];
    const hasVFC = typeof idle.requestVideoFrameCallback === "function";
    const vfcIds: [VFC, number][] = [];
    const watch = (v: VFC, i: number) => {
      if (!hasVFC) return;
      const cb = () => {
        dirty[i] = true;
        if (alive) vfcIds[i] = [v, v.requestVideoFrameCallback!(cb)];
      };
      vfcIds[i] = [v, v.requestVideoFrameCallback!(cb)];
    };
    watch(idle, 0);
    watch(talk, 1);

    // ---- silence <-> speech state machine (pose-matched transitions) ----
    type Mode = "idle" | "seekTalk" | "toTalk" | "talk" | "seekIdle" | "toIdle";
    let mode: Mode = "idle";
    let fadeFrom = 0;
    let fadeAt = 0;
    let seekAt = 0;
    let mix = 0;
    let env = 0; // voice envelope (fast attack, slow release)
    let silentFor = 0;
    let last = performance.now();
    let raf = 0;
    let seeked = false;
    const FADE_IN = 0.26;
    const FADE_OUT = 0.34;
    const { fps, i2t, t2i } = SABINA_MOTION;
    const frameOf = (v: HTMLVideoElement, n: number) =>
      Math.min(n - 1, Math.max(0, Math.floor(v.currentTime * fps)));
    const onSeeked = () => (seeked = true);
    idle.addEventListener("seeked", onSeeked);
    talk.addEventListener("seeked", onSeeked);
    const seekTo = (v: HTMLVideoElement, frame: number) => {
      seeked = false;
      // land slightly ahead: the source clip keeps moving while the seek completes
      const t = ((frame + 2) / fps) % (v.duration || 1);
      try {
        v.currentTime = t;
      } catch {
        seeked = true;
      }
    };

    const upload = (i: number, v: HTMLVideoElement) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, tex[i]!);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, v);
    };

    const revealAt = (now: number) => {
      const { stage: st, at } = stageRef.current;
      const t = (now - at) / 1000;
      if (st === "entering") return toCanvas(ease(Math.min(1, Math.max(0, (t - 0.75) / 1.15))));
      if (st === "leaving")
        return toCanvas(1 - ease(Math.min(1, Math.max(0, (t - 0.3) / 1.05))));
      if (st === "on") return 1;
      return 0;
    };

    let hov = 0;
    const tick = (now: number) => {
      if (!alive) return;
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const lv = levelRef.current();
      env += (lv - env) * (lv > env ? 0.45 : 0.08);
      silentFor = lv > 0.03 ? 0 : silentFor + dt;
      const wantTalk = talkingRef.current && silentFor < 0.9;
      const isNIdle = idle.readyState >= 2;
      const isNTalk = talk.readyState >= 2;

      switch (mode) {
        case "idle":
          if (wantTalk && talk.readyState >= 1) {
            const c = i2t[frameOf(idle, i2t.length)] ?? [0];
            seekTo(talk, c[Math.floor(Math.random() * c.length)] ?? 0);
            void talk.play().catch(() => {});
            seekAt = now;
            mode = "seekTalk";
          }
          break;
        case "seekTalk":
          if (!wantTalk) {
            mode = "idle";
            talk.pause();
          } else if ((seeked && isNTalk) || now - seekAt > 450) {
            mode = "toTalk";
            fadeFrom = mix;
            fadeAt = now;
          }
          break;
        case "toTalk": {
          const k = Math.min(1, (now - fadeAt) / 1000 / FADE_IN);
          mix = fadeFrom + (1 - fadeFrom) * smooth(k);
          if (k >= 1) mode = "talk";
          break;
        }
        case "talk":
          if (!wantTalk) {
            seekTo(idle, t2i[frameOf(talk, t2i.length)] ?? 0);
            seekAt = now;
            mode = "seekIdle";
          }
          break;
        case "seekIdle":
          if (wantTalk) mode = "talk";
          else if ((seeked && isNIdle) || now - seekAt > 450) {
            mode = "toIdle";
            fadeFrom = mix;
            fadeAt = now;
          }
          break;
        case "toIdle": {
          const k = Math.min(1, (now - fadeAt) / 1000 / FADE_OUT);
          mix = fadeFrom * (1 - smooth(k));
          if (wantTalk) {
            mode = "toTalk";
            fadeFrom = mix;
            fadeAt = now;
          } else if (k >= 1) {
            mix = 0;
            mode = "idle";
            talk.pause();
          }
          break;
        }
      }
      // Lips follow her voice: louder/faster syllables speed the clip up, pauses slow it down.
      if (isNTalk && mode !== "idle") {
        const target = silentFor > 0.18 ? 0.72 : 0.86 + Math.min(1, env * 1.5) * 0.3;
        talk.playbackRate += (target - talk.playbackRate) * Math.min(1, dt * 6);
      }
      hov += ((hoverRef.current ? 1 : 0) - hov) * Math.min(1, dt * 5);

      if (!isNIdle) return;
      if (cv.width !== idle.videoWidth) {
        cv.width = idle.videoWidth;
        cv.height = idle.videoHeight;
      }
      gl.viewport(0, 0, cv.width, cv.height);
      if (dirty[0] || !hasVFC) {
        upload(0, idle);
        dirty[0] = false;
      }
      const useTalk = isNTalk && mix > 0.001;
      if (useTalk && (dirty[1] || !hasVFC)) {
        upload(1, talk);
        dirty[1] = false;
      }
      gl.uniform1f(U.m, useTalk ? mix : 0);
      gl.uniform2f(U.px, 1.4 / cv.width, 1.4 / cv.height);
      gl.uniform1f(U.rev, revealAt(now));
      gl.uniform1f(U.amp, Math.min(1, env));
      gl.uniform1f(U.tm, now / 1000);
      gl.uniform1f(U.hov, hov);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (!ready && !failed) {
        ready = true;
        clearTimeout(failTimer);
        readyRef.current(true);
      }
    };
    raf = requestAnimationFrame(tick);
    const onVis = () => {
      if (document.hidden) {
        idle.pause();
        talk.pause();
      } else {
        void idle.play().catch(() => {});
        if (mode !== "idle") void talk.play().catch(() => {});
      }
    };
    document.addEventListener("visibilitychange", onVis);
    // Some browsers refuse muted autoplay until the first tap: retry then.
    const kick = () => void idle.play().catch(() => {});
    window.addEventListener("pointerdown", kick, { once: true, capture: true });
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      clearTimeout(failTimer);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pointerdown", kick, true);
      for (const e of vfcIds) if (e) e[0].cancelVideoFrameCallback?.(e[1]);
      for (const v of [idle, talk]) {
        v.removeEventListener("seeked", onSeeked);
        v.pause();
        v.removeAttribute("src");
        v.innerHTML = "";
        v.load();
      }
      gl.deleteProgram(prog);
      for (const t of tex) gl.deleteTexture(t);
    };
  }, []);

  return <canvas ref={cvRef} className="sab-live" aria-hidden="true" width={440} height={1280} />;
}
