# صوت سابينا — طريقة إعادة إنتاجه

سابينا (سبينة) تتكلم بصوت طبيعي يُولَّد وقت الطلب، وليس ملفاً صوتياً مخزّناً.

## الخدمة
- العنوان: `POST /api/public/sabina-tts` (داخل التطبيق)
- المصدر: Lovable AI Gateway — `https://ai.gateway.lovable.dev/v1/audio/speech`
- نموذج الصوت: `google/gemini-3.1-flash-tts-preview`
- اسم الصوت: `Sulafat` (صوت أنثوي دافئ)
- الشكل: PCM بتردد 24000 هرتز، يصل على شكل SSE (قطعbase64)
- المفتاح: `LOVABLE_API_KEY` — توفّره المنصة، ولا يُكتب داخل الملفات

## توجيه الصوت (يُرسل مع كل نص)
- عربي: "Read the following Arabic text aloud as a young, warm, caring female doctor with a gentle Levantine Jordanian accent, calm and reassuring, natural pace: "
- إنجليزي: "Read the following aloud as a young, warm, caring female doctor, calm and reassuring, natural pace: "

## المحادثة (عقل سابينا)
- نموذج المحادثة: `openai/gpt-6.1-sol` عبر البوابة نفسها
- شخصيتها ودليلها: `components/sabina/sabina-brain.ts` و `sabina-sections.ts`
- الأوامر (prompts) كاملة في `server/sabina.server.ts`

## ملاحظة
الملفات في هذا المجلد منسوخة كما هي من مشروع مزهر الطبي.
