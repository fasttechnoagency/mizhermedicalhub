// Sabina's guided-tour knowledge: one entry per section of Mizher Medical Hub.
// Browser-safe (no imports) so both the chat UI / offline brain and the server prompt use it.
export type SabinaSectionLang = "ar" | "en";
type Txt = Record<SabinaSectionLang, string>;

export type SabinaSection = {
  id: string;
  path: string;
  match: (pathname: string) => boolean;
  name: Txt;
  /** One or two sentences she says when the visitor arrives on the section. */
  intro: Txt;
  /** Full guided explanation (markdown) — used offline and as the AI's source of truth. */
  explain: Txt;
  /** Section-specific quick questions in the chat panel. */
  chips: Record<SabinaSectionLang, string[]>;
  /** Extra facts for the live AI only (English). */
  facts?: string;
};

const is = (p: string) => (x: string) => x === p || x === `${p}/`;
const under = (p: string) => (x: string) => x.startsWith(`${p}/`) && x.length > p.length + 1;

export const SECTIONS: SabinaSection[] = [
  {
    id: "home",
    path: "/",
    match: (x) => x === "/" || x === "",
    name: { ar: "الصفحة الرئيسية", en: "Home page" },
    intro: {
      ar: "أهلاً فيك بالصفحة الرئيسية لمزهر الطبي 🩺 من هون بتوصل لكل خدماتنا: الأطباء، المستشفيات، المختبرات، المتجر والسياحة العلاجية. بدك أشرحلك الصفحة؟",
      en: "Welcome to Mizher's home page 🩺 From here you reach every service: doctors, hospitals, labs, the store and medical tourism. Shall I walk you through it?",
    },
    explain: {
      ar: `**الصفحة الرئيسية** هي بوابتك لكل خدمات مزهر الطبي 🩺 وفيها بالترتيب:
- **الواجهة والبحث الطبي:** اكتب اسم طبيب أو تخصص أو خدمة وابدأ البحث مباشرة، مع أرقام سريعة عن المنصة.
- **خدماتنا الصحية:** بطاقات توصلك لـ[الأطباء](/doctors)، [المستشفيات](/hospitals)، [المختبرات](/labs)، [المتجر الطبي](/marketplace)، [السياحة العلاجية](/packages) و[الاختبارات النفسية](/tests).
- **انضم كمقدّم خدمة:** إذا كنت طبيب أو مستشفى أو مختبر أو صيدلية، سجّل من هون.
- **أبرز المتخصصين في الأردن:** بطاقات أطباء مع التخصص والتقييم، اضغط على أي طبيب لتشوف ملفه وتحجز.
- **منتجات المتجر الصحي:** مختارات من المكملات والأجهزة ومنتجات العناية.
- **المستشفيات والعيادات** و**باقات علاجية شاملة** للسياحة العلاجية.
- **المجتمع:** منشورات الأطباء وأسئلة المرضى.
- **المعلومات القانونية والتذييل:** روابط المنصة، بوابات مقدّمي الخدمة، [عن المنصة](/about)، [تواصل معنا](/contact)، الإيميل والهاتف.
من الشريط العلوي بتتنقل بين الأقسام، وفيه السلة والإشعارات وحسابك واختيار اللغة.`,
      en: `The **home page** is your gateway to everything on Mizher 🩺 In order:
- **Hero & medical search:** type a doctor, specialty or service and search straight away, plus quick platform stats.
- **Our Health Services:** cards leading to [Doctors](/doctors), [Hospitals](/hospitals), [Labs](/labs), the [Medical store](/marketplace), [Medical tourism](/packages) and [Self-assessment tests](/tests).
- **Join as a provider:** doctors, hospitals, labs and pharmacies can register here.
- **Top Specialists in Jordan:** doctor cards with specialty and rating — tap one to open the profile and book.
- **Health store products:** a selection of supplements, devices and care items.
- **Hospitals & clinics** and **All-Inclusive Treatment Packages** for medical tourism.
- **Community:** doctors' posts and patients' questions.
- **Legal info & footer:** site links, provider portals, [About](/about), [Contact](/contact), email and phone.
The top bar moves between sections and holds your cart, notifications, account and language.`,
    },
    chips: {
      ar: ["شو الخدمات اللي بتقدمها المنصة؟", "كيف أنضم كطبيب؟"],
      en: ["What services does Mizher offer?", "How do I join as a doctor?"],
    },
    facts:
      "Header menu: Home, Marketplace, Doctors, Hospitals, Medical Tourism, Labs + cart, notifications, profile, language (English / العربية / Azərbaycan). Mobile bottom bar: Home, Marketplace, Doctors, More. Most sections require a free account; visitors who are not signed in are sent to /login first.",
  },
  {
    id: "doctors",
    path: "/doctors",
    match: is("/doctors"),
    name: { ar: "دليل الأطباء", en: "Doctor directory" },
    intro: {
      ar: "هون **دليل الأطباء** 👨‍⚕️ بتقدر تبحث وتفلتر حسب التخصص والجنس والرسوم، وتحجز عيادة أو رسالة أو صوت أو فيديو. بشرحلك كيف؟",
      en: "This is the **Doctor directory** 👨‍⚕️ Search and filter by specialty, gender and fee, then book in clinic, by message, voice or video. Want a quick tour?",
    },
    explain: {
      ar: `**دليل الأطباء** بيجمع أطباء الأردن بمكان واحد 👨‍⚕️
- **البحث:** اكتب اسم الطبيب أو التخصص وبتطلعلك اقتراحات فورية.
- **الفلاتر:** التخصص (الكل، جلدية، قلب، عظام، تجميل، عام، أسنان، عيون)، جنس الطبيب، وترتيب الرسوم من الأقل للأعلى أو العكس.
- **بطاقة الطبيب:** الصورة، التخصص، التقييم، سنوات الخبرة، الموقع والرسوم، مع زر لفتح الملف وزر للحجز.
- **«هل أنت طبيب؟»:** إذا كنت طبيب، سجّل عيادتك من [لوحة الطبيب](/doctor-console).

**كيف تحجز خطوة بخطوة:**
1. اختار الطبيب وافتح ملفه.
2. اختار نوع الاستشارة: **رسالة** (افتراضياً 15 د.أ)، **اتصال صوتي** (20 د.أ) أو **فيديو** (25 د.أ) — وكل طبيب ممكن يحدد أسعاره.
3. حدّد اليوم والوقت، واكتب اسمك وإيميلك وهاتفك.
4. ادفع أونلاين بأمان عبر **PayPal**، وبتلاقي موعدك في [ملفك الشخصي](/profile) ← المواعيد.`,
      en: `The **Doctor directory** brings Jordan's doctors together 👨‍⚕️
- **Search:** type a doctor's name or specialty and get instant suggestions.
- **Filters:** specialty (All, Dermatology, Cardiology, Orthopedics, Aesthetic, General, Dental, Eye care), doctor's gender, and fee low→high or high→low.
- **Doctor card:** photo, specialty, rating, experience, location and fee, with buttons to open the profile or book.
- **"Are you a doctor?"** — register your practice from the [Doctor console](/doctor-console).

**How to book, step by step:**
1. Pick a doctor and open the profile.
2. Choose the consultation type: **message** (default 15 JOD), **voice call** (20 JOD) or **video** (25 JOD) — each doctor may set their own prices.
3. Pick the day and time, then enter your name, email and phone.
4. Pay securely online with **PayPal**; your appointment appears in [My profile](/profile) → Appointments.`,
    },
    chips: {
      ar: ["كيف أختار التخصص المناسب؟", "شو الفرق بين الرسالة والصوت والفيديو؟"],
      en: ["How do I pick the right specialty?", "Message vs voice vs video?"],
    },
  },
  {
    id: "doctor",
    path: "/doctors/<id>",
    match: under("/doctors"),
    name: { ar: "ملف الطبيب", en: "Doctor profile" },
    intro: {
      ar: "هذا **ملف الطبيب** 🩺 فيه نبذته وخدماته وموقعه وتقييمات المرضى، ومنه بتحجز مباشرة. بدك أشرحلك؟",
      en: "This is the **doctor's profile** 🩺 with bio, services, location and patient reviews — and you can book right here. Shall I explain?",
    },
    explain: {
      ar: `**ملف الطبيب** فيه كل اللي بتحتاجه قبل الحجز 🩺
- **أعلى الصفحة:** الاسم والصورة، التخصص، شارة التوثيق، التقييم، سنوات الخبرة والموقع.
- **أزرار الاستشارة:** عيادة، رسالة، اتصال صوتي أو فيديو — بتظهر فقط الأنواع اللي فعّلها الطبيب مع سعر كل نوع.
- **نبذة:** تعريف بالطبيب وتخصصاته الدقيقة.
- **الخدمات المقدمة:** الإجراءات والخدمات اللي بيقدمها.
- **الموقع:** خريطة وزر لفتح Google Maps.
- **تجارب المرضى:** تقييمات المرضى السابقين.
- **أضف تقييمك:** اختار عدد النجوم واكتب اسمك وتعليقك (اختياري) — تقييمك بيحدّث تقييم الطبيب.

اضغط على نوع الاستشارة، فبتنتقل لصفحة [الحجز](/booking) والطبيب جاهز ومختار، ثم اختار الموعد وادفع عبر PayPal.`,
      en: `The **doctor profile** has everything you need before booking 🩺
- **Top:** name and photo, specialty, verified badge, rating, years of experience and location.
- **Consultation buttons:** clinic, message, voice or video — only the types the doctor enabled, each with its price.
- **About:** the doctor's introduction and sub-specialties.
- **Services offered:** procedures and services they provide.
- **Location:** a map and a Google Maps button.
- **Patient reviews:** what previous patients said.
- **Leave a review:** pick stars, add your name and comment (optional) — it updates the doctor's rating.

Tap a consultation type to go to [Booking](/booking) with this doctor already selected, then pick a time and pay with PayPal.`,
    },
    chips: {
      ar: ["كيف أحجز مع هذا الطبيب؟", "كيف أكتب تقييم؟"],
      en: ["How do I book this doctor?", "How do I leave a review?"],
    },
  },
  {
    id: "hospitalBook",
    path: "/hospitals/<id>/book",
    match: (x) => /^\/hospitals\/[^/]+\/book\/?$/.test(x),
    name: { ar: "حجز موعد في المستشفى", en: "Hospital booking" },
    intro: {
      ar: "هون بتحجز موعدك بالمستشفى بأربع خطوات بسيطة 🏥 بدك أمشي معك فيها؟",
      en: "Here you book your hospital appointment in four simple steps 🏥 Want me to walk you through them?",
    },
    explain: {
      ar: `**حجز موعد في المستشفى** بأربع خطوات 🏥
1. **الخدمة:** اختار نوع الخدمة — استشارة، فحص عام، عملية جراحية، تحليل مخبري، أشعة وتصوير أو طوارئ — ومعها القسم إذا بدك.
2. **الموعد:** اختار يوم من الـ14 يوم الجاية ووقت بين **8 الصبح و5 المسا**.
3. **بيانات المريض:** الاسم ورقم الهاتف (إلزامي)، والإيميل والملاحظات (اختياري).
4. **الملخص والدفع:** راجع التفاصيل وادفع بأمان عبر **PayPal**.
بعد الدفع بيطلعلك ملخص الموعد. لحالات الطوارئ الحقيقية لا تحجز — اتصل **911** فوراً.`,
      en: `**Hospital booking** in four steps 🏥
1. **Service:** choose consultation, general checkup, surgery, lab test, imaging/X-ray or emergency — plus a department if you like.
2. **Date & time:** any of the next 14 days, between **8 am and 5 pm**.
3. **Patient details:** name and phone (required), email and notes (optional).
4. **Summary & payment:** review and pay securely with **PayPal**.
After paying you'll see your appointment summary. For a real emergency don't book — call **911** right away.`,
    },
    chips: {
      ar: ["شو البيانات المطلوبة؟", "كيف بدفع؟"],
      en: ["What details are required?", "How do I pay?"],
    },
  },
  {
    id: "hospitals",
    path: "/hospitals",
    match: is("/hospitals"),
    name: { ar: "المستشفيات", en: "Hospitals" },
    intro: {
      ar: "هذا قسم **المستشفيات** 🏥 بتلاقي مستشفيات ومراكز وعيادات الأردن، وبتفلتر حسب النوع والمدينة. أشرحلك؟",
      en: "This is the **Hospitals** section 🏥 hospitals, centres and clinics across Jordan, filtered by type and city. Shall I explain?",
    },
    explain: {
      ar: `قسم **المستشفيات** 🏥
- **البحث:** باسم المستشفى أو التخصص.
- **الفلاتر:** النوع (مستشفى خاص، مستشفى حكومي، مركز متخصص، عيادة) والمدينة.
- **بطاقة المستشفى:** الاسم، الموقع، التقييم، شارات «موثّق» و«مميّز»، وأزرار لعرض الملف أو حجز موعد.
- **دعوة للتسجيل:** إذا بتمثّل مستشفى، سجّله من [لوحة المستشفى](/hospital-console).

**صفحة كل مستشفى** فيها: نبذة، **التخصصات والأقسام**، **الخدمات**، الخريطة، **التأمين المقبول**، معلومات التواصل والموقع الإلكتروني، وزر الحجز اللي بياخدك لخطوات: الخدمة ← الموعد ← بيانات المريض ← الدفع.`,
      en: `The **Hospitals** section 🏥
- **Search:** by hospital name or specialty.
- **Filters:** type (Private hospital, Public hospital, Specialist centre, Clinic) and city.
- **Hospital card:** name, location, rating, "verified"/"featured" badges, and buttons to view the profile or book.
- **Registration banner:** represent a hospital? Register it from the [Hospital console](/hospital-console).

**Each hospital page** shows: about, **specialties & departments**, **services**, map, **accepted insurance**, contact details and website, and a booking button that takes you through: service → date & time → patient details → payment.`,
    },
    chips: {
      ar: ["كيف أحجز في مستشفى؟", "كيف أعرف إذا تأميني مقبول؟"],
      en: ["How do I book at a hospital?", "Is my insurance accepted?"],
    },
  },
  {
    id: "hospital",
    path: "/hospitals/<id>",
    match: under("/hospitals"),
    name: { ar: "صفحة المستشفى", en: "Hospital profile" },
    intro: {
      ar: "هذي **صفحة المستشفى** 🏥 فيها الأقسام والخدمات والتأمينات المقبولة، ومنها بتحجز موعدك. أشرحلك؟",
      en: "This is the **hospital's page** 🏥 departments, services and accepted insurance — and you can book from here. Shall I explain?",
    },
    explain: {
      ar: `**صفحة المستشفى** 🏥 بالترتيب:
- **الواجهة:** صورة واسم ونوع المستشفى، شارات التوثيق والتميّز، الهاتف والموقع الإلكتروني وأرقام مثل عدد الأسرّة وسنة التأسيس.
- **نبذة** عن المستشفى.
- **التخصصات والأقسام** و**الخدمات المقدمة**.
- **الخريطة** للوصول.
- **التأمين المقبول:** تأكد إذا شركة تأمينك موجودة.
- **الحجز:** اختار الخدمة والقسم ← اليوم والوقت ← بيانات المريض ← تأكيد ودفع عبر PayPal. حجزك بيوصل للمستشفى وبيكون «قيد الانتظار» لحتى يأكدوه.`,
      en: `The **hospital page** 🏥 in order:
- **Header:** photo, name and type, verified/featured badges, phone, website and figures like beds and year founded.
- **About** the hospital.
- **Specialties & departments** and **services offered**.
- **Map** for directions.
- **Accepted insurance:** check whether your insurer is listed.
- **Booking:** service & department → day & time → patient details → confirm and pay with PayPal. Your booking reaches the hospital as "pending" until they confirm it.`,
    },
    chips: {
      ar: ["كيف أحجز هون؟", "شو يعني حالة «قيد الانتظار»؟"],
      en: ["How do I book here?", "What does 'pending' mean?"],
    },
  },
  {
    id: "labs",
    path: "/labs",
    match: is("/labs"),
    name: { ar: "المختبرات", en: "Labs" },
    intro: {
      ar: "هون **المختبرات الطبية** 🧪 بتلاقي مختبرات بمدينتك، وبعضها بيجيك **للبيت** لسحب العينة. بشرحلك القسم؟",
      en: "Here are the **medical labs** 🧪 find labs in your city — some even come **to your home** for samples. Shall I explain?",
    },
    explain: {
      ar: `قسم **المختبرات** 🧪
- **البحث والفلترة حسب المدينة.**
- **بطاقة المختبر:** الموقع، التقييم، شارة **زيارة منزلية** إذا متوفرة، و**السعر ابتداءً من**، وزر لفتح الصفحة.
- **صفحة المختبر:** نبذة، **الخدمات والفحوصات** (مثل: صورة الدم CBC، السكر، الدهون، وظائف الكبد والكلى، الغدة الدرقية TSH، تحليل البول، فيتامين د، السكر التراكمي HbA1c، فحص الحمل، الزراعة والحساسية، PCR)، ساعات العمل، معلومات التواصل، الخريطة والتأمينات المقبولة.
- **كيف تستفيد:** اختار المختبر المناسب وتواصل معه مباشرة من صفحته لتحدد موعد أو زيارة منزلية.
- إذا عندك مختبر، سجّله من [لوحة المختبر](/lab-console).
ملاحظة: نتائج التحاليل لازم يقرأها طبيبك.`,
      en: `The **Labs** section 🧪
- **Search and filter by city.**
- **Lab card:** location, rating, a **home visit** badge when available, the **starting price**, and a button to open the page.
- **Lab page:** about, **services & tests** (e.g. CBC, blood sugar, lipid panel, liver and kidney function, thyroid TSH, urine analysis, vitamin D, HbA1c, pregnancy test, culture & sensitivity, PCR), working hours, contact details, map and accepted insurance.
- **How to use it:** choose a lab and contact it directly from its page to arrange a visit or home collection.
- Own a lab? Register it from the [Lab console](/lab-console).
Note: your doctor should always interpret your results.`,
    },
    chips: {
      ar: ["شو يعني زيارة منزلية؟", "أي تحليل بحتاج؟"],
      en: ["What is a home visit?", "Which test do I need?"],
    },
  },
  {
    id: "lab",
    path: "/labs/<id>",
    match: under("/labs"),
    name: { ar: "صفحة المختبر", en: "Lab profile" },
    intro: {
      ar: "هذي **صفحة المختبر** 🧪 فيها الفحوصات اللي بيقدمها وساعات العمل وطرق التواصل. أشرحلك؟",
      en: "This is the **lab's page** 🧪 its tests, working hours and contact options. Shall I explain?",
    },
    explain: {
      ar: `**صفحة المختبر** 🧪
- **الواجهة:** الاسم والصورة، التوثيق والتقييم، الموقع، شارة **زيارة منزلية** والسعر ابتداءً من.
- **نبذة عن المختبر.**
- **الخدمات والفحوصات:** قائمة التحاليل المتوفرة.
- **معلومات التواصل:** الهاتف والإيميل والموقع الإلكتروني وساعات العمل.
- **الخريطة** و**التأمين المقبول**.
للحجز أو طلب زيارة منزلية، تواصل مع المختبر مباشرة بالهاتف من هذي الصفحة.`,
      en: `The **lab page** 🧪
- **Header:** name and photo, verification and rating, location, **home visit** badge and starting price.
- **About the lab.**
- **Services & tests:** the tests it offers.
- **Contact info:** phone, email, website and working hours.
- **Map** and **accepted insurance**.
To book or request a home visit, contact the lab directly from this page.`,
    },
    chips: { ar: ["كيف أطلب زيارة منزلية؟"], en: ["How do I request a home visit?"] },
  },
  {
    id: "tests",
    path: "/tests",
    match: is("/tests"),
    name: { ar: "الاختبارات والمقاييس النفسية", en: "Self-assessment tests" },
    intro: {
      ar: "هون **مقاييس تقييم ذاتي** 🧠 مثل مقياس بيك للاكتئاب والقلق. بتعطيك مؤشر أولي وما بتغني عن الطبيب. بشرحلك؟",
      en: "These are **self-assessment scales** 🧠 like the Beck depression and anxiety inventories. They give a first indication, not a diagnosis. Want a tour?",
    },
    explain: {
      ar: `قسم **الاختبارات** فيه 7 مقاييس معتمدة للتقييم الذاتي 🧠:
- **C.A.R.S** — مقياس تقدير التوحد في الطفولة.
- **SIAS** — مقياس قلق التفاعل الاجتماعي.
- **SWAN** — مقياس فرط الحركة وتشتت الانتباه ADHD.
- **Y-BOCS** — مقياس ييل–براون للوسواس القهري.
- **BDI** — مقياس بيك للاكتئاب.
- **BAI** — مقياس بيك للقلق.
- **Davidson** — مقياس كرب ما بعد الصدمة PTSD.

**كيف تستخدمه:** اختار المقياس ← اقرأ الشرح ← جاوب على كل سؤال بصدق (التالي/السابق) ← بتطلعلك **نتيجة ونصيحة**، وبتقدر تعيد الاختبار.
النتيجة **مؤشر أولي وليست تشخيص** — إذا كانت مرتفعة احجز مع [طبيب نفسي](/doctors). وإذا عندك أفكار بإيذاء نفسك اتصل **911** فوراً 💙`,
      en: `The **Tests** section has 7 validated self-assessment scales 🧠:
- **C.A.R.S** — Childhood Autism Rating Scale.
- **SIAS** — Social Interaction Anxiety Scale.
- **SWAN** — ADHD rating scale.
- **Y-BOCS** — Yale–Brown Obsessive Compulsive Scale.
- **BDI** — Beck Depression Inventory.
- **BAI** — Beck Anxiety Inventory.
- **Davidson** — PTSD scale.

**How to use it:** pick a scale → read the explanation → answer each question honestly (Next/Previous) → get a **score and advice**, and restart any time.
The score is a **first indication, not a diagnosis** — if it's high, book a [psychiatrist](/doctors). If you have thoughts of harming yourself, call **911** now 💙`,
    },
    chips: {
      ar: ["أي مقياس يناسبني؟", "هل النتيجة تشخيص؟"],
      en: ["Which scale suits me?", "Is the score a diagnosis?"],
    },
    facts:
      "The Tests page is questionnaires only — it does not sell or book lab tests; for lab tests point to /labs.",
  },
  {
    id: "marketplace",
    path: "/marketplace",
    match: is("/marketplace"),
    name: { ar: "المتجر الطبي", en: "Medical marketplace" },
    intro: {
      ar: "أهلاً فيك بـ**المتجر الطبي** 💊 مكملات وأجهزة ومنتجات عناية من صيدليات ومتاجر موثوقة، مع سلة ودفع أونلاين. أشرحلك؟",
      en: "Welcome to the **Medical marketplace** 💊 supplements, devices and care products from trusted pharmacies, with a cart and online payment. Shall I explain?",
    },
    explain: {
      ar: `**المتجر الطبي** 💊
- **البحث** باسم المنتج.
- **الفئات:** مكملات غذائية، أجهزة طبية، أدوات عناية، أدوية، مستحضرات، رعاية الطفل.
- **فلتر المتجر:** اختار صيدلية أو متجر معيّن.
- **الترتيب:** افتراضي، السعر من الأقل للأعلى أو العكس، الأعلى تقييماً.
- **بطاقة المنتج:** الصورة، الاسم، المتجر، السعر بالدينار (والسعر قبل الخصم إذا في عرض)، وزر الإضافة للسلة.

**كيف تشتري:**
1. افتح المنتج أو أضفه للسلة مباشرة واختار الكمية.
2. افتح **السلة** من أعلى الصفحة وعدّل الكميات.
3. اكتب الاسم والهاتف وعنوان التوصيل (إلزامي)، والإيميل والمدينة (اختياري).
4. إذا معك **كود خصم** اكتبه واضغط «تطبيق».
5. راجع المجموع: المنتجات − الخصم + التوصيل، وادفع عبر **PayPal**.
بعدها بتطلعلك صفحة الشكر برقم الطلب، وبتتابع حالته من [ملفك](/profile) ← الطلبات.
بعض المنتجات بتحتاج **وصفة طبية** — استشر طبيبك أو الصيدلاني قبل أي دواء.`,
      en: `The **Medical marketplace** 💊
- **Search** by product name.
- **Categories:** Supplements, Medical devices, Care tools, Medications, Cosmetics, Baby care.
- **Store filter:** shop from one pharmacy or store.
- **Sort:** default, price low→high or high→low, top rated.
- **Product card:** photo, name, store, price in JOD (with the old price when on offer) and an add-to-cart button.

**How to buy:**
1. Open a product or add it to the cart and choose the quantity.
2. Open the **cart** at the top and adjust quantities.
3. Enter name, phone and delivery address (required), email and city (optional).
4. Have a **promo code**? Enter it and tap "Apply".
5. Check the total: items − discount + delivery, then pay with **PayPal**.
You'll get a thank-you page with your order number and can track it in [My profile](/profile) → Orders.
Some items need a **prescription** — always check with your doctor or pharmacist before any medicine.`,
    },
    chips: {
      ar: ["كيف أستخدم كود الخصم؟", "شو المنتجات المتوفرة؟", "كيف أتابع طلبي؟"],
      en: ["How do I use a promo code?", "Which products are available?", "How do I track my order?"],
    },
    facts:
      "Order statuses: pending, confirmed, processing, shipped, delivered, cancelled. Delivery fees are set per store. Marketplace prices always show in JOD.",
  },
  {
    id: "product",
    path: "/products/<id>",
    match: under("/products"),
    name: { ar: "صفحة المنتج", en: "Product page" },
    intro: {
      ar: "هذي **صفحة المنتج** 🛍️ فيها السعر والتوفر والوصف، ومنها بتضيفه للسلة. بدك أشرحلك عن المنتج؟",
      en: "This is the **product page** 🛍️ price, stock and description — add it to your cart from here. Want me to explain this product?",
    },
    explain: {
      ar: `**صفحة المنتج** 🛍️
- **الصورة** واسم **المتجر/الصيدلية** والفئة.
- **الاسم والتقييم والسعر** — وإذا في خصم بيظهر السعر الأصلي مشطوب.
- **التوفر** وإذا المنتج **بحاجة لوصفة طبية**.
- **الكمية** وزر **أضف للسلة** أو الشراء المباشر.
- **الوصف ومعلومات المنتج.**
بعد الإضافة، افتح السلة لإكمال الطلب والدفع عبر PayPal. اسألني عن المنتج وبحكيلك عنه 🙂`,
      en: `The **product page** 🛍️
- **Photo**, the **store/pharmacy** and category.
- **Name, rating and price** — with the original price struck through when discounted.
- **Stock** and whether it **needs a prescription**.
- **Quantity** and **Add to cart** or buy now.
- **Description and product details.**
Then open the cart to finish the order and pay with PayPal. Ask me about this product and I'll tell you more 🙂`,
    },
    chips: { ar: ["احكيلي عن هذا المنتج"], en: ["Tell me about this product"] },
  },
  {
    id: "packages",
    path: "/packages",
    match: is("/packages"),
    name: { ar: "السياحة العلاجية", en: "Medical tourism" },
    intro: {
      ar: "هون **باقات السياحة العلاجية** ✈️ علاجات شاملة في الأردن بسعر واضح، وبتقدر تقارن بين باقتين. أشرحلك؟",
      en: "These are **medical tourism packages** ✈️ all-inclusive treatment in Jordan at a clear price — and you can compare two. Shall I explain?",
    },
    explain: {
      ar: `**السياحة العلاجية** ✈️ — الأردن من أهم وجهات العلاج بالمنطقة.
- **بطاقة الباقة:** الصورة، العنوان، المستشفى، المدة بالأيام، التقييم والسعر.
- **المقارنة:** حدد حتى **باقتين** واضغط **«مقارنة العروض»** لتشوف الفروقات جنب بعض (إذا اخترت ثالثة بتستبدل الأقدم).
- **صفحة الباقة:** الوصف، **الخدمات المشمولة**، السعر، ثم تعبّي الاسم والهاتف (إلزامي) والإيميل والملاحظات، وتدفع عبر **PayPal**.
بعد التأكيد، فريقنا بيتواصل معك لترتيب التفاصيل.`,
      en: `**Medical tourism** ✈️ — Jordan is one of the region's leading treatment destinations.
- **Package card:** photo, title, hospital, duration in days, rating and price.
- **Compare:** select up to **two** packages and tap **"Compare now"** to see them side by side (a third choice replaces the oldest).
- **Package page:** description, **what's included**, price, then fill in name and phone (required), email and notes, and pay with **PayPal**.
After confirmation our team contacts you to arrange the details.`,
    },
    chips: {
      ar: ["كيف أقارن بين باقتين؟", "شو بتشمل الباقة؟"],
      en: ["How do I compare packages?", "What does a package include?"],
    },
  },
  {
    id: "package",
    path: "/packages/<id>",
    match: under("/packages"),
    name: { ar: "حجز الباقة العلاجية", en: "Package checkout" },
    intro: {
      ar: "هذي صفحة **حجز الباقة** ✈️ فيها شو بتشمل الباقة وسعرها، ومنها بتحجز وتدفع. أشرحلك؟",
      en: "This is the **package checkout** ✈️ what's included and the price — book and pay here. Shall I explain?",
    },
    explain: {
      ar: `**حجز الباقة العلاجية** ✈️
- **الصورة والعنوان والتقييم والوصف.**
- **الخدمات المشمولة** بالباقة.
- **السعر** الإجمالي.
- **بيانات المريض:** الاسم والهاتف (إلزامي)، الإيميل والملاحظات (اختياري).
- **الدفع** عبر **PayPal**، وبعدها رسالة تأكيد وبيتواصل معك فريقنا.`,
      en: `**Package checkout** ✈️
- **Photo, title, rating and description.**
- **Included services.**
- The total **price**.
- **Patient details:** name and phone (required), email and notes (optional).
- **Payment** with **PayPal**, then a confirmation and our team will contact you.`,
    },
    chips: { ar: ["احكيلي عن هذه الباقة"], en: ["Tell me about this package"] },
  },
  {
    id: "booking",
    path: "/booking",
    match: is("/booking"),
    name: { ar: "حجز موعد مع طبيب", en: "Doctor booking" },
    intro: {
      ar: "هون بتكمّل **حجز موعدك** 📅 بثلاث خطوات: الموعد، البيانات، الدفع. بمشي معك فيها؟",
      en: "Here you complete your **appointment booking** 📅 in three steps: schedule, details, payment. Shall I guide you?",
    },
    explain: {
      ar: `**حجز موعد مع طبيب** 📅 بثلاث خطوات:
1. **الموعد:** اختار نوع الاستشارة المتاح عند الطبيب (رسالة، صوت، فيديو) ثم اليوم والوقت.
2. **البيانات:** الاسم الكامل والإيميل والهاتف (إلزامي) وملاحظات اختيارية عن حالتك.
3. **الدفع:** راجع الملخص وادفع بأمان عبر **PayPal**.
بعد النجاح بتقدر ترجع للرئيسية أو تحجز موعد ثاني، وبتلاقي موعدك في [ملفك](/profile) ← المواعيد. لاستشارة الفيديو، بيفتحلك رابط المكالمة وقت الموعد.
نصيحة: ابدأ من [دليل الأطباء](/doctors) واختار الطبيب أولاً، فبيوصل هون جاهز.`,
      en: `**Doctor booking** 📅 in three steps:
1. **Schedule:** choose a consultation type the doctor offers (message, voice, video), then the day and time.
2. **Details:** full name, email and phone (required) plus optional notes about your case.
3. **Payment:** review the summary and pay securely with **PayPal**.
After success you can go home or book another; your appointment is in [My profile](/profile) → Appointments. For video consultations, the call link opens at appointment time.
Tip: start from the [Doctor directory](/doctors) and pick the doctor first — they arrive here pre-selected.`,
    },
    chips: {
      ar: ["كيف بتشتغل استشارة الفيديو؟", "وين بلاقي موعدي؟"],
      en: ["How does a video consultation work?", "Where do I find my appointment?"],
    },
    facts: "Booking statuses: pending, confirmed, completed, cancelled.",
  },
  {
    id: "community",
    path: "/community",
    match: is("/community"),
    name: { ar: "مجتمع مزهر", en: "Community" },
    intro: {
      ar: "أهلاً بـ**مجتمع مزهر** 💬 هون بتقرأ نصائح الأطباء وأسئلة المرضى وإجاباتها. أشرحلك؟",
      en: "Welcome to the **Mizher community** 💬 read doctors' tips and patients' questions with answers. Shall I explain?",
    },
    explain: {
      ar: `**مجتمع مزهر** 💬 فيه تبويبين:
- **منشورات الأطباء:** نصائح ومقالات قصيرة من أطباء المنصة، وبتقدر تتفاعل وتعلّق عليها.
- **أسئلة المرضى:** قسم «اسأل طبيب» و**إجابات سابقة** على أسئلة شائعة.
المعلومات هون عامة وتثقيفية — لحالتك الخاصة احجز استشارة مع [طبيب](/doctors).`,
      en: `The **Mizher community** 💬 has two tabs:
- **Doctor posts:** tips and short articles from Mizher's doctors — react and comment.
- **Patient questions:** "Ask a doctor" and **previous answers** to common questions.
Information here is general and educational — for your own case, book a [doctor](/doctors).`,
    },
    chips: { ar: ["كيف أعلّق على منشور؟"], en: ["How do I comment on a post?"] },
    facts:
      "The 'Ask a doctor' submit button and the community search box are not working yet — for a personal question suggest booking a message consultation with a doctor instead.",
  },
  {
    id: "profile",
    path: "/profile",
    match: (x) => x === "/profile" || x.startsWith("/profile/"),
    name: { ar: "ملفي الشخصي", en: "My profile" },
    intro: {
      ar: "هذا **ملفك الشخصي** 👤 فيه مواعيدك وطلباتك ورسائلك وإشعاراتك. بدك أشرحلك التبويبات؟",
      en: "This is **your profile** 👤 your appointments, orders, messages and notifications. Want me to explain the tabs?",
    },
    explain: {
      ar: `**ملفي الشخصي** 👤 فيه 6 تبويبات:
- **معلوماتي:** الاسم، الإيميل، الهاتف، تاريخ الميلاد، فصيلة الدم، العنوان والحساسية.
- **المواعيد:** كل حجوزاتك مع حالتها: قيد الانتظار، مؤكد، مكتمل أو ملغي.
- **الرسائل:** محادثاتك المباشرة مع الأطباء.
- **الإشعارات:** تحديثات الحجوزات والطلبات والرسائل.
- **طرق الدفع:** بطاقات محفوظة على جهازك للتسهيل (الدفع الفعلي دائماً عبر PayPal الآمن).
- **الطلبات:** طلبات المتجر وحالتها: قيد الانتظار، مؤكد، قيد التجهيز، تم الشحن، تم التوصيل أو ملغي.`,
      en: `**My profile** 👤 has 6 tabs:
- **My info:** name, email, phone, date of birth, blood type, address and allergies.
- **Appointments:** all your bookings with status: pending, confirmed, completed or cancelled.
- **Messages:** your direct conversations with doctors.
- **Notifications:** updates on bookings, orders and messages.
- **Payment methods:** cards saved on this device for convenience (actual payment always goes through secure PayPal).
- **Orders:** store orders and their status: pending, confirmed, processing, shipped, delivered or cancelled.`,
    },
    chips: {
      ar: ["شو معنى حالات الطلب؟", "وين رسائلي مع الطبيب؟"],
      en: ["What do order statuses mean?", "Where are my doctor messages?"],
    },
    facts: "Edits on the My info tab are not saved to the account yet.",
  },
  {
    id: "about",
    path: "/about",
    match: is("/about"),
    name: { ar: "عن منصة مزهر الطبي", en: "About Mizher" },
    intro: {
      ar: "هون بتتعرف على **منصة مزهر الطبي** 💙 مين إحنا وشو بنقدم ولمين. أحكيلك عنا؟",
      en: "Here you'll get to know **Mizher Medical Hub** 💙 who we are, what we offer and who it's for. Shall I tell you about us?",
    },
    explain: {
      ar: `**عن مزهر الطبي** 💙
- **مين إحنا:** منصة صحية أردنية بتجمع الأطباء والمستشفيات والمختبرات والصيدليات والسياحة العلاجية بمكان واحد.
- **شو بنقدم:** بحث وحجز أطباء (عيادة، رسالة، صوت، فيديو)، حجز مستشفيات، دليل مختبرات، متجر طبي، باقات علاجية، مقاييس تقييم ذاتي ومجتمع صحي.
- **لمين:** للمرضى داخل الأردن وخارجه، ولمقدّمي الخدمات الصحية اللي بدهم يوصلوا لمرضى أكثر.
- **المؤسس:** **د. عبدالرحمن سالم مزهر**.
- **قيمنا:** الثقة، الخصوصية، وسهولة الوصول للرعاية.`,
      en: `**About Mizher** 💙
- **Who we are:** a Jordanian health platform bringing doctors, hospitals, labs, pharmacies and medical tourism together.
- **What we offer:** finding and booking doctors (clinic, message, voice, video), hospital booking, a lab directory, a medical store, treatment packages, self-assessment scales and a health community.
- **Who it's for:** patients in Jordan and abroad, and healthcare providers who want to reach more patients.
- **Founder:** **Dr. Abdelrahman Salem Mizher**.
- **Values:** trust, privacy and easy access to care.`,
    },
    chips: { ar: ["مين مؤسس المنصة؟"], en: ["Who founded Mizher?"] },
  },
  {
    id: "contact",
    path: "/contact",
    match: is("/contact"),
    name: { ar: "تواصل معنا", en: "Contact us" },
    intro: {
      ar: "بدك تتواصل معنا؟ 📞 أسرع طريقة واتساب على **+962 7 9990 2083** أو الإيميل. أشرحلك الخيارات؟",
      en: "Want to reach us? 📞 The fastest way is WhatsApp on **+962 7 9990 2083** or email. Shall I show the options?",
    },
    explain: {
      ar: `**تواصل معنا** 📞
- **الهاتف وواتساب:** **+962 7 9990 2083** — [راسلنا على واتساب](https://wa.me/962799902083).
- **الإيميل:** support@mizhermedicalhub.com
- **الموقع:** عمّان، الأردن.
- **نموذج التواصل:** الاسم والإيميل والرسالة.
للرد الأسرع استخدم واتساب أو الإيميل مباشرة. وللطوارئ: **911**.`,
      en: `**Contact us** 📞
- **Phone & WhatsApp:** **+962 7 9990 2083** — [message us on WhatsApp](https://wa.me/962799902083).
- **Email:** support@mizhermedicalhub.com
- **Location:** Amman, Jordan.
- **Contact form:** name, email and message.
For the fastest reply use WhatsApp or email directly. For emergencies: **911**.`,
    },
    chips: { ar: ["رقم الواتساب"], en: ["WhatsApp number"] },
    facts: "The contact form does not actually send messages yet — always recommend WhatsApp or email.",
  },
  {
    id: "doctorConsole",
    path: "/doctor-console",
    match: (x) => x.startsWith("/doctor-console"),
    name: { ar: "لوحة الطبيب", en: "Doctor console" },
    intro: {
      ar: "هذي **لوحة الطبيب** 👨‍⚕️ منها بتسجّل عيادتك وبتدير مواعيدك واستشاراتك وأسعارك. أشرحلك؟",
      en: "This is the **Doctor console** 👨‍⚕️ register your practice and manage appointments, consultations and prices. Shall I explain?",
    },
    explain: {
      ar: `**لوحة الطبيب** 👨‍⚕️
**التسجيل:** الاسم بالعربي والإنجليزي، الهاتف، رقم الترخيص، الموقع، رسوم الكشف، سنوات الخبرة، التخصص، الجنس، النبذة والخدمات ← رسوم تسجيل لمرة واحدة **1 دولار** ← طلبك بيكون **قيد المراجعة** لحتى توافق الإدارة وتعطيك بيانات الدخول.
**بعد الموافقة، التبويبات:**
- **نظرة عامة:** ملخص المواعيد والأرباح.
- **المواعيد:** تأكيد أو إكمال أو إلغاء الحجوزات.
- **استشارات الفيديو:** بدء مكالمة الفيديو مع المريض بوقت الموعد.
- **الرسائل:** الرد على استشارات المرضى المكتوبة.
- **الخدمات:** تفعيل الرسالة/الصوت/الفيديو وتحديد سعر كل نوع.
- **الملف الطبي:** تعديل بياناتك وصورتك وموقعك.
- **معلومات الدخول:** اسم المستخدم وكلمة المرور.`,
      en: `The **Doctor console** 👨‍⚕️
**Registration:** name in Arabic and English, phone, licence number, location, fee, years of experience, specialty, gender, bio and services → a one-time **$1** registration fee → your request stays **under review** until the admin approves it and issues your login.
**After approval, the tabs:**
- **Overview:** appointments and earnings at a glance.
- **Appointments:** confirm, complete or cancel bookings.
- **Video consultations:** start the video call with the patient at appointment time.
- **Messages:** answer patients' written consultations.
- **Services:** enable message/voice/video and set each price.
- **Profile:** edit your details, photo and location.
- **Login info:** username and password.`,
    },
    chips: {
      ar: ["كيف أسجّل كطبيب؟", "كم رسوم التسجيل؟"],
      en: ["How do I register as a doctor?", "What is the registration fee?"],
    },
  },
  {
    id: "hospitalConsole",
    path: "/hospital-console",
    match: (x) => x.startsWith("/hospital-console") || x.startsWith("/clinic-console"),
    name: { ar: "لوحة المستشفى والعيادة", en: "Hospital & clinic console" },
    intro: {
      ar: "هذي **لوحة المستشفى/العيادة** 🏥 منها بتسجّل منشأتك وبتدير الحجوزات والأقسام. أشرحلك؟",
      en: "This is the **Hospital / clinic console** 🏥 register your facility and manage bookings and departments. Shall I explain?",
    },
    explain: {
      ar: `**لوحة المستشفى والعيادة** 🏥
**التسجيل:** الاسم بالعربي والإنجليزي، الهاتف، المدينة، العنوان، رسوم الكشف، النوع (خاص، حكومي، مركز متخصص، عيادة)، الوصف والتخصصات ← رسوم تسجيل **1 دولار** لمرة واحدة ← مراجعة وموافقة الإدارة.
**التبويبات:**
- **نظرة عامة:** عدد الحجوزات والطلبات المعلّقة.
- **الحجوزات:** تأكيد أو إكمال أو إلغاء مواعيد المرضى.
- **الأقسام والخدمات:** إضافة أقسامك وخدماتك.
- **معلومات المستشفى:** الصور والوصف والتأمينات والموقع.
- **معلومات الدخول.**`,
      en: `The **Hospital & clinic console** 🏥
**Registration:** name in Arabic and English, phone, city, address, fee, type (private, public, specialist centre, clinic), description and specialties → one-time **$1** fee → admin review and approval.
**Tabs:**
- **Overview:** bookings and pending requests.
- **Bookings:** confirm, complete or cancel patient appointments.
- **Departments & services:** add your departments and services.
- **Hospital info:** photos, description, insurance and location.
- **Login info.**`,
    },
    chips: { ar: ["كيف أسجّل مستشفى؟"], en: ["How do I register a hospital?"] },
  },
  {
    id: "labConsole",
    path: "/lab-console",
    match: (x) => x.startsWith("/lab-console"),
    name: { ar: "لوحة المختبر", en: "Lab console" },
    intro: {
      ar: "هذي **لوحة المختبر** 🧪 منها بتسجّل مختبرك وبتعرض فحوصاتك وخدمة الزيارة المنزلية. أشرحلك؟",
      en: "This is the **Lab console** 🧪 register your lab and list your tests and home-visit service. Shall I explain?",
    },
    explain: {
      ar: `**لوحة المختبر** 🧪
**التسجيل:** الاسم، الهاتف، الإيميل، المدينة، العنوان والوصف بالعربي والإنجليزي، ساعات العمل، السعر ابتداءً من، الخريطة، الموقع الإلكتروني، الزيارة المنزلية والفحوصات ← رسوم **1 دولار** ← موافقة الإدارة.
**التبويبات:** نظرة عامة، **الخدمات** (اختار من فحوصات جاهزة مثل CBC والسكر والدهون والغدة وفيتامين د أو أضف فحوصاتك)، **معلومات المختبر**، و**معلومات الدخول**.`,
      en: `The **Lab console** 🧪
**Registration:** name, phone, email, city, address and description in Arabic and English, working hours, starting price, map, website, home visits and tests → **$1** fee → admin approval.
**Tabs:** Overview, **Services** (pick ready-made tests like CBC, sugar, lipids, thyroid, vitamin D — or add your own), **Lab info** and **Login info**.`,
    },
    chips: { ar: ["كيف أسجّل مختبري؟"], en: ["How do I register my lab?"] },
  },
  {
    id: "retailerConsole",
    path: "/retailer-console",
    match: (x) => x.startsWith("/retailer-console"),
    name: { ar: "لوحة الصيدلية والمتجر", en: "Pharmacy & store console" },
    intro: {
      ar: "هذي **لوحة الصيدلية/المتجر** 💊 منها بتعرض منتجاتك وبتدير الطلبات وأكواد الخصم. أشرحلك؟",
      en: "This is the **Pharmacy & store console** 💊 list products and manage orders and promo codes. Shall I explain?",
    },
    explain: {
      ar: `**لوحة الصيدلية والمتجر** 💊
**التسجيل:** الاسم، النوع، الهاتف، العنوان، المدينة، رقم الترخيص والوصف ← رسوم **1 دولار** ← موافقة الإدارة.
**التبويبات:**
- **المنتجات:** إضافة وتعديل المنتجات (الاسم والوصف، الفئة، السعر والسعر الأصلي، الكمية بالمخزون، الصورة، «بحاجة لوصفة» و«ينصح به الأطباء»).
- **الطلبات:** متابعة الطلبات وتغيير حالتها: مؤكد، قيد التجهيز، تم الشحن، تم التوصيل.
- **أكواد الخصم:** إنشاء أكواد خصم لعملائك.
- **معلومات المتجر:** البيانات ورسوم التوصيل.
- **معلومات الدخول.**`,
      en: `The **Pharmacy & store console** 💊
**Registration:** name, type, phone, address, city, licence number and description → **$1** fee → admin approval.
**Tabs:**
- **Products:** add and edit products (name and description, category, price and original price, stock, image, "needs prescription", "doctor recommended").
- **Orders:** track orders and update status: confirmed, processing, shipped, delivered.
- **Promo codes:** create discount codes for customers.
- **Store info:** details and delivery fee.
- **Login info.**`,
    },
    chips: { ar: ["كيف أضيف منتج؟"], en: ["How do I add a product?"] },
  },
  {
    id: "admin",
    path: "/admin",
    match: (x) => x.startsWith("/admin"),
    name: { ar: "لوحة الإدارة", en: "Admin dashboard" },
    intro: {
      ar: "هذي **لوحة الإدارة** ⚙️ لإدارة المنصة بالكامل. بدك أشرحلك أقسامها؟",
      en: "This is the **Admin dashboard** ⚙️ for running the whole platform. Want me to explain its sections?",
    },
    explain: {
      ar: `**لوحة الإدارة** ⚙️ (للمشرفين فقط):
- **نظرة عامة** على المنصة.
- **الأطباء، المستشفيات، المختبرات، المتاجر، المنتجات:** إضافة وتعديل وحذف، وموافقة أو تعليق مقدّمي الخدمة.
- **المستخدمين.**
- **الحجوزات والطلبات** وحالاتها.
- **منشورات المجتمع** والمحتوى الاجتماعي.
- **بيانات دخول مقدّمي الخدمة:** قبول أو رفض الطلبات وإصدار بيانات الدخول.
- **البانرات الترويجية** للصفحة الرئيسية.`,
      en: `The **Admin dashboard** ⚙️ (admins only):
- Platform **overview**.
- **Doctors, hospitals, labs, stores, products:** add, edit, delete, and approve or suspend providers.
- **Users.**
- **Bookings & orders** and their statuses.
- **Community posts** and social feed.
- **Provider credentials:** approve or reject requests and issue logins.
- **Promo banners** for the home page.`,
    },
    chips: { ar: ["كيف أوافق على طبيب جديد؟"], en: ["How do I approve a new doctor?"] },
  },
  {
    id: "login",
    path: "/login",
    match: is("/login"),
    name: { ar: "تسجيل الدخول", en: "Sign in" },
    intro: {
      ar: "هون بتسجّل دخولك 🔐 بالإيميل وكلمة المرور أو بحساب Google. بحاجة مساعدة؟",
      en: "Sign in here 🔐 with email and password or your Google account. Need help?",
    },
    explain: {
      ar: `**تسجيل الدخول** 🔐
- **Google:** دخول بضغطة وحدة.
- **الإيميل وكلمة المرور.**
- **نسيت كلمة المرور؟** [استعادتها من هون](/forgot-password).
- **ما عندك حساب؟** [سجّل مجاناً](/register).
- **مقدّمو الخدمة** (أطباء، مستشفيات، مختبرات، صيدليات) بيدخلوا ببيانات الدخول اللي أعطتهم إياها الإدارة.
الحساب مطلوب لتصفح الأقسام والحجز والشراء.`,
      en: `**Sign in** 🔐
- **Google:** one-tap sign-in.
- **Email and password.**
- **Forgot your password?** [Reset it here](/forgot-password).
- **No account?** [Sign up free](/register).
- **Providers** (doctors, hospitals, labs, pharmacies) sign in with the login issued by the admin.
An account is needed to browse sections, book and buy.`,
    },
    chips: { ar: ["نسيت كلمة المرور"], en: ["I forgot my password"] },
  },
  {
    id: "register",
    path: "/register",
    match: is("/register"),
    name: { ar: "إنشاء حساب", en: "Create account" },
    intro: {
      ar: "أهلاً فيك! 🙂 التسجيل مجاني وبياخذ دقيقة، بحساب Google أو بالإيميل. أشرحلك؟",
      en: "Welcome! 🙂 Signing up is free and takes a minute — with Google or email. Shall I explain?",
    },
    explain: {
      ar: `**إنشاء حساب** 🙂
1. اختار **Google** أو اكتب **الإيميل وكلمة المرور** وأكّدها (لازم تتطابق).
2. بيوصلك **إيميل تفعيل** — افتحه واضغط الرابط (إذا ما وصل، في زر لإعادة الإرسال وشيّك على مجلد الرسائل غير المرغوبة).
3. بعد التفعيل بترجع للرئيسية وحسابك جاهز للحجز والشراء.`,
      en: `**Create an account** 🙂
1. Choose **Google** or enter **email and password** and confirm it (they must match).
2. You'll receive a **verification email** — open it and tap the link (there's a resend button; check spam too).
3. Once verified you're back home, ready to book and shop.`,
    },
    chips: { ar: ["ما وصلني إيميل التفعيل"], en: ["I didn't get the verification email"] },
  },
  {
    id: "password",
    path: "/forgot-password",
    match: (x) => x.startsWith("/forgot-password") || x.startsWith("/reset-password"),
    name: { ar: "استعادة كلمة المرور", en: "Password reset" },
    intro: {
      ar: "نسيت كلمة المرور؟ ولا يهمك 🔑 اكتب إيميلك وبيوصلك رابط لتعيين كلمة جديدة.",
      en: "Forgot your password? No worries 🔑 enter your email and you'll get a link to set a new one.",
    },
    explain: {
      ar: `**استعادة كلمة المرور** 🔑
1. اكتب إيميل حسابك واضغط إرسال.
2. افتح الإيميل واضغط رابط الاستعادة.
3. اكتب كلمة المرور الجديدة وأكّدها، ثم [سجّل دخولك](/login).`,
      en: `**Password reset** 🔑
1. Enter your account email and send.
2. Open the email and tap the reset link.
3. Enter and confirm your new password, then [sign in](/login).`,
    },
    chips: { ar: [], en: [] },
  },
  {
    id: "payment",
    path: "/payment/return",
    match: (x) => x.startsWith("/payment") || x.startsWith("/thank-you"),
    name: { ar: "الدفع والتأكيد", en: "Payment & confirmation" },
    intro: {
      ar: "هون بنتحقق من دفعتك عبر PayPal 💳 وبنعرضلك الإيصال. إذا في أي مشكلة أنا هون.",
      en: "Here we verify your PayPal payment 💳 and show your receipt. If anything goes wrong, I'm here.",
    },
    explain: {
      ar: `**الدفع والتأكيد** 💳
- **جاري التحقق من الدفع:** بنتأكد من PayPal إنو الدفعة تمّت، ثم بتطلعلك رسالة نجاح أو فشل مع زر إعادة المحاولة.
- **تم إلغاء الدفع:** ما انخصم منك شي، وبتقدر ترجع وتدفع.
- **صفحة الشكر:** إيصال فيه رقم الطلب أو الحجز، بياناتك، المنتجات والمجموع.
تابع حجوزاتك وطلباتك من [ملفك](/profile).`,
      en: `**Payment & confirmation** 💳
- **Verifying your payment:** we confirm with PayPal, then show success or failure with a retry button.
- **Payment cancelled:** nothing was charged; you can go back and pay.
- **Thank-you page:** a receipt with your order or booking number, details, items and total.
Track bookings and orders in [My profile](/profile).`,
    },
    chips: { ar: ["انخصم المبلغ وما وصلني تأكيد"], en: ["I was charged but got no confirmation"] },
  },
];

const FALLBACK = SECTIONS[0] as SabinaSection;

/** The section the visitor is on (home when nothing matches). */
export function sectionFor(pathname: string): SabinaSection {
  const p = (pathname || "/").split(/[?#]/)[0] || "/";
  return SECTIONS.find((s) => s.match(p)) ?? FALLBACK;
}

export function sectionById(id: string): SabinaSection | undefined {
  return SECTIONS.find((s) => s.id === id);
}

/** Every section's tour, for the live AI's instructions. */
export function platformGuide(): string {
  return SECTIONS.map(
    (s) =>
      `### ${s.name.en} / ${s.name.ar} — ${s.path}\n${s.explain.en}${s.facts ? `\nInternal notes: ${s.facts}` : ""}`,
  ).join("\n\n");
}
