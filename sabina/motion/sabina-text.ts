import type { SabinaLang } from "./sabina-brain";

export const SABINA_T: Record<
  SabinaLang,
  {
    name: string;
    sub: string;
    ph: string;
    input: string;
    hi: string;
    q: string[];
    ask: string;
    thx: string;
    hello: string;
    bye: string;
    err: string;
    lang: string;
    voiceOn: string;
    voiceOff: string;
    voiceUnavailable: string;
    clear: string;
    min: string;
    mic: string;
    send: string;
    open: string;
    hear: string;
    disclaimer: string;
    listening: string;
    explainPage: string;
    pause: string;
    resume: string;
    tourDone: (section: string) => string;
    explainAsk: (section: string) => string;
  }
> = {
  ar: {
    name: "د. سبينة",
    sub: "طبيبتك المساعدة في مزهر الطبي · متصلة الآن",
    ph: "اكتب سؤالك… مثلاً: عندي صداع مستمر، لأي طبيب أروح؟",
    input: "رسالتك",
    hi: "أهلاً وسهلاً فيك! 🩺 أنا **سبينة**، طبيبتك المساعدة في مزهر الطبي. بساعدك تلاقي الطبيب والتخصص المناسب، وبجاوبك عن الحجز والمستشفيات والمختبرات والصيدلية والسياحة العلاجية. كيف بقدر أساعدك اليوم؟",
    q: [
      "أي طبيب يناسب حالتي؟",
      "كيف أحجز موعد؟",
      "استشارة فيديو",
      "المختبرات والتحاليل",
      "الصيدلية",
      "السياحة العلاجية",
    ],
    ask: "اسألني 💬",
    thx: "شكراً سبينة 🤍",
    hello:
      "أهلاً وسهلاً! أنا **سبينة** 🩺 طبيبتك المساعدة في مزهر الطبي. رح أرافقك وأعرّفك على كل قسم بتفتحه، وإذا عندك سؤال اسألني بأي وقت.",
    bye: "العفو! دمت بصحة وعافية 💙 إذا احتجتني، أنا هون بالزاوية.",
    err: "صار خلل بسيط بالاتصال، فجاوبتك من معلومات المنصة:",
    lang: "EN",
    voiceOn: "تشغيل الصوت",
    voiceOff: "كتم الصوت",
    voiceUnavailable: "صوت سبينة الأصلي غير متاح الآن. تحقّق من اتصال الإنترنت وأعد المحاولة؛ يمكنك متابعة القراءة.",
    clear: "محادثة جديدة",
    min: "تصغير",
    mic: "تحدث مع سبينة",
    send: "إرسال",
    open: "تحدث مع د. سبينة",
    hear: "🔊 اسمع صوتي",
    disclaimer: "سبينة تقدم معلومات عامة ولا تغني عن الطبيب · للطوارئ 911",
    listening: "أسمعك…",
    explainPage: "📖 اشرحي لي هذه الصفحة",
    pause: "⏸ إيقاف مؤقت",
    resume: "▶ كمّلي الشرح",
    tourDone: (s) =>
      `هيك بتكون عرفت كل شي عن **${s}** ✨ إذا عندك أي سؤال أو بدك تفاصيل أكثر، اسألني 💬`,
    explainAsk: (s) => `اشرحي لي قسم «${s}» بالتفصيل: شو فيه وكيف أستخدمه خطوة بخطوة`,
  },
  en: {
    name: "Dr. Sabina",
    sub: "Your assistant doctor at Mizher · online",
    ph: "Ask me… e.g. I have a constant headache, which doctor?",
    input: "Your message",
    hi: "Hello and welcome! 🩺 I'm **Sabina**, your assistant doctor at Mizher Medical Hub. I'll help you find the right specialty and doctor, and answer anything about booking, hospitals, labs, the pharmacy and medical tourism. How can I help you today?",
    q: [
      "Which doctor suits me?",
      "How do I book?",
      "Video consultation",
      "Labs & tests",
      "Pharmacy",
      "Medical tourism",
    ],
    ask: "Ask me 💬",
    thx: "Thanks, Sabina 🤍",
    hello:
      "Welcome! I'm **Sabina** 🩺 your assistant doctor at Mizher. I'll walk you through every section you open — and you can ask me anything, any time.",
    bye: "My pleasure! Stay well 💙 I'm right here in the corner if you need me.",
    err: "There was a small connection issue, so I answered from the platform information:",
    lang: "ع",
    voiceOn: "Turn voice on",
    voiceOff: "Mute voice",
    voiceUnavailable: "Sabina's original voice is unavailable. Check your connection and try again; you can still read her reply.",
    clear: "New chat",
    min: "Minimize",
    mic: "Talk to Sabina",
    send: "Send",
    open: "Chat with Dr. Sabina",
    hear: "🔊 Hear my voice",
    disclaimer: "Sabina shares general information, not a diagnosis · Emergency 911",
    listening: "Listening…",
    explainPage: "📖 Explain this page",
    pause: "⏸ Pause",
    resume: "▶ Continue",
    tourDone: (s) =>
      `That's everything about the **${s}** ✨ Any question or want more detail? Just ask me 💬`,
    explainAsk: (s) => `Explain the "${s}" section in detail: what's on it and how to use it step by step`,
  },
};
