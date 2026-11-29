// Picks a body gesture for what Sabina is saying, sentence by sentence (Arabic + English).
// The gesture is a short CSS motion layered on top of the filmed body (see .sab-gesture in sabina.css).
export type SabinaGesture =
  | "greet" | "point" | "explain" | "think" | "nod" | "warn" | "care" | "bow" | "count" | "none";

const RULES: [SabinaGesture, RegExp][] = [
  ["warn", /(emergency|urgent|911|danger|warning|immediately|طوارئ|عاجل|خطر|تحذير|فورا|فوراً|انتبه)/i],
  ["bow", /(goodbye|bye|see you|take care|thank you|thanks|مع السلامة|وداعا|وداعاً|إلى اللقاء|شكرا|شكراً|في أمان الله)/i],
  ["greet", /(hello|hi\b|welcome|i'm sabina|i am sabina|مرحبا|مرحباً|أهلا|أهلاً|اهلا|السلام عليكم|أنا سبينة|انا سبينة)/i],
  ["think", /(\?|؟|let me|let's see|maybe|perhaps|دعني|لنرى|ربما|ماذا|كيف|هل )/i],
  ["point", /(click|tap|press|here|below|above|button|open|choose|select|اضغط|انقر|هنا|الزر|زر |أسفل|اعلى|أعلى|اختر|افتح)/i],
  ["count", /(first|second|third|step|1\.|2\.|3\.|أولا|أولاً|ثانيا|ثانياً|ثالثا|الخطوة|خطوات)/i],
  ["care", /(health|pain|doctor|care|feel|sorry|صحة|ألم|الم|طبيب|دكتور|رعاية|اشعر|أشعر|آسفة|سلامتك)/i],
  ["nod", /(yes|sure|of course|great|exactly|correct|نعم|أكيد|بالتأكيد|ممتاز|رائع|صحيح|طبعا|طبعاً)/i],
];

export function gestureFor(sentence: string): SabinaGesture {
  const s = sentence.trim();
  if (!s) return "none";
  for (const [g, re] of RULES) if (re.test(s)) return g;
  return "explain";
}

/** Splits speech into sentences and estimates how long each is spoken (ms). */
export function gesturePlan(text: string): { gesture: SabinaGesture; ms: number }[] {
  const clean = text.replace(/[*_#`>\[\]()]/g, " ");
  const parts = clean.split(/(?<=[.!?؟。\n])\s+/).map((p) => p.trim()).filter(Boolean);
  return parts.map((p) => ({ gesture: gestureFor(p), ms: Math.max(1200, p.length * 65) }));
}
