// Sabina (سبينة) — Mizher Medical Hub's AI doctor-assistant.
// Server-only: holds the prompt, the Lovable AI Gateway calls and LOVABLE_API_KEY.
import { createOpenAI } from "@ai-sdk/openai";
import { streamText, type ModelMessage } from "ai";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

import { platformGuide, sectionFor } from "@/components/sabina/sabina-sections";
import {
  createLovableAiGatewayRunIdFetch,
  getLovableAiGatewayRunId,
  getLovableAiGatewayResponseHeaders,
} from "./run-id.server";

const GATEWAY_URL = "https://ai.gateway.lovable.dev";
const CHAT_MODEL = "openai/gpt-6.1-sol";
const SPEECH_MODEL = "google/gemini-3.1-flash-tts-preview";
const SPEECH_VOICE = "Sulafat"; // warm female voice

const ChatBody = z.object({
  lang: z.enum(["ar", "en"]),
  page: z.string().max(200).optional(),
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(2000) }))
    .min(1)
    .max(16),
});

const SpeechBody = z.object({
  lang: z.enum(["ar", "en"]),
  text: z.string().min(1).max(1200),
});

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function statusOf(error: unknown): number {
  const e = error as {
    statusCode?: number;
    status?: number;
    cause?: { statusCode?: number };
  } | null;
  return e?.statusCode ?? e?.status ?? e?.cause?.statusCode ?? 500;
}

type Row = Record<string, unknown>;
const clip = (v: unknown, n = 80) => (v == null ? "" : String(v).replace(/\s+/g, " ").slice(0, n));

const list = (v: unknown, n = 120) =>
  clip(Array.isArray(v) ? (v as unknown[]).map((x) => (typeof x === "object" ? JSON.stringify(x) : String(x))).join(", ") : v, n);
const money = (v: unknown) => (v == null || v === "" ? "" : `${clip(v, 10)} JOD`);

/** A live snapshot of the platform's catalogue so Sabina can explain real doctors, hospitals, labs, products and packages. */
async function catalogSnapshot(): Promise<string> {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) return "";
  try {
    const db = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: {
        fetch: (input, init) => {
          const h = new Headers(typeof Request !== "undefined" && input instanceof Request ? input.headers : undefined);
          if (init?.headers) new Headers(init.headers).forEach((v, k) => h.set(k, v));
          if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
          h.set("apikey", key);
          return fetch(input, { ...init, headers: h });
        },
      },
    });
    const [doctors, hospitals, labs, packages, products, shopItems, retailers] = await Promise.all([
      db
        .from("doctors")
        .select(
          "id,name_en,name_ar,specialty_en,specialty_ar,bio_en,location_en,clinic_name_en,consultation_fee,fee_message,fee_voice,fee_video,active_message,active_voice,active_video,rating,experience_years,available_today,services,insurance_accepted,languages,status",
        )
        .order("rating", { ascending: false })
        .limit(40),
      db
        .from("hospitals")
        .select("id,name_en,name_ar,description_en,city,type,specialties,services,insurance_accepted,consultation_fee,beds_count,rating,status")
        .order("rating", { ascending: false })
        .limit(25),
      db
        .from("labs")
        .select("id,name_en,name_ar,description_en,city,services,home_visit,working_hours,insurance_accepted,consultation_fee,rating,status")
        .order("rating", { ascending: false })
        .limit(20),
      db
        .from("treatment_packages")
        .select("id,title_en,title_ar,description_en,price,duration_days,hospital_name,category,inclusions")
        .limit(20),
      db
        .from("products")
        .select("id,name_en,name_ar,description_en,price,category,in_stock,doctor_recommended,local_product")
        .limit(40),
      db
        .from("retailer_products")
        .select("id,name_en,name_ar,description_en,price,original_price,category,unit,requires_prescription,stock_quantity,retailer_name_en,is_active")
        .limit(60),
      db.from("retailers").select("id,name_en,name_ar,type,city,delivery_fee_enabled,delivery_fee,status").limit(20),
    ]);
    const lines: string[] = [];
    // Leave out listings that are still waiting for approval or were turned down.
    const live = (r: Row) => !["pending", "rejected", "suspended", "inactive"].includes(String(r["status"] ?? ""));
    const d = ((doctors.data ?? []) as Row[]).filter(live);
    if (d.length) {
      lines.push("DOCTORS (link: /doctors/<id>):");
      for (const r of d) {
        const remote = [
          r["active_message"] ? `message ${money(r["fee_message"])}` : "",
          r["active_voice"] ? `voice ${money(r["fee_voice"])}` : "",
          r["active_video"] ? `video ${money(r["fee_video"])}` : "",
        ].filter(Boolean).join(", ");
        lines.push(
          `- ${clip(r["name_en"])} / ${clip(r["name_ar"])} | ${clip(r["specialty_en"])} / ${clip(r["specialty_ar"])} | ${clip(r["clinic_name_en"], 40)} ${clip(r["location_en"], 40)} | clinic fee ${money(r["consultation_fee"])}${remote ? ` | remote: ${remote}` : ""} | ${clip(r["experience_years"], 4)} yrs | rating ${clip(r["rating"], 4)}${r["available_today"] ? " | available today" : ""} | services: ${list(r["services"], 100)} | insurance: ${list(r["insurance_accepted"], 80)} | languages: ${list(r["languages"], 40)} | about: ${clip(r["bio_en"], 120)} | id ${clip(r["id"], 40)}`,
        );
      }
    }
    const h = ((hospitals.data ?? []) as Row[]).filter(live);
    if (h.length) {
      lines.push("HOSPITALS (link: /hospitals/<id>, booking: /hospitals/<id>/book):");
      for (const r of h)
        lines.push(
          `- ${clip(r["name_en"])} / ${clip(r["name_ar"])} | ${clip(r["city"], 30)} | ${clip(r["type"], 20)} | specialties: ${list(r["specialties"], 100)} | services: ${list(r["services"], 100)} | insurance: ${list(r["insurance_accepted"], 80)} | fee ${money(r["consultation_fee"])} | beds ${clip(r["beds_count"], 6)} | about: ${clip(r["description_en"], 120)} | id ${clip(r["id"], 40)}`,
        );
    }
    const l = ((labs.data ?? []) as Row[]).filter(live);
    if (l.length) {
      lines.push("LABS (link: /labs/<id>):");
      for (const r of l)
        lines.push(
          `- ${clip(r["name_en"])} / ${clip(r["name_ar"])} | ${clip(r["city"], 30)} | home visit: ${r["home_visit"] ? "yes" : "no"} | hours ${clip(r["working_hours"], 40)} | tests/services: ${list(r["services"], 160)} | insurance: ${list(r["insurance_accepted"], 80)} | about: ${clip(r["description_en"], 100)} | id ${clip(r["id"], 40)}`,
        );
    }
    const p = (packages.data ?? []) as Row[];
    if (p.length) {
      lines.push("MEDICAL TOURISM PACKAGES (link: /packages/<id>):");
      for (const r of p)
        lines.push(
          `- ${clip(r["title_en"])} / ${clip(r["title_ar"])} | ${clip(r["category"], 30)} | ${money(r["price"])} | ${clip(r["duration_days"], 4)} days | ${clip(r["hospital_name"], 40)} | includes: ${list(r["inclusions"], 140)} | about: ${clip(r["description_en"], 120)} | id ${clip(r["id"], 40)}`,
        );
    }
    const pr = (products.data ?? []) as Row[];
    const sp = ((shopItems.data ?? []) as Row[]).filter((r) => r["is_active"] !== false);
    if (pr.length || sp.length) {
      lines.push("PHARMACY & STORE PRODUCTS (link: /products/<id>, store: /marketplace):");
      for (const r of pr)
        lines.push(
          `- ${clip(r["name_en"])} / ${clip(r["name_ar"])} | ${clip(r["category"], 30)} | ${money(r["price"])} | ${r["in_stock"] === false ? "out of stock" : "in stock"}${r["doctor_recommended"] ? " | doctor recommended" : ""}${r["local_product"] ? " | made in Jordan" : ""} | about: ${clip(r["description_en"], 120)} | id ${clip(r["id"], 40)}`,
        );
      for (const r of sp)
        lines.push(
          `- ${clip(r["name_en"])} / ${clip(r["name_ar"])} | sold by ${clip(r["retailer_name_en"], 40)} | ${clip(r["category"], 30)} | ${money(r["price"])}${r["original_price"] && Number(r["original_price"]) > Number(r["price"]) ? ` (was ${money(r["original_price"])})` : ""}${r["unit"] ? ` per ${clip(r["unit"], 15)}` : ""} | ${Number(r["stock_quantity"] ?? 1) > 0 ? "in stock" : "out of stock"}${r["requires_prescription"] ? " | needs a prescription" : ""} | about: ${clip(r["description_en"], 120)} | id ${clip(r["id"], 40)}`,
        );
    }
    const rt = ((retailers.data ?? []) as Row[]).filter(live);
    if (rt.length) {
      lines.push("PHARMACIES & STORES:");
      for (const r of rt)
        lines.push(
          `- ${clip(r["name_en"])} / ${clip(r["name_ar"])} | ${clip(r["type"], 20)} | ${clip(r["city"], 30)} | delivery: ${r["delivery_fee_enabled"] ? money(r["delivery_fee"]) : "free / not set"}`,
        );
    }
    return lines.join("\n");
  } catch {
    return "";
  }
}

function instructions(lang: "ar" | "en", page: string | undefined, catalog: string) {
  const current = sectionFor(page || "/");
  return `You are Sabina (سبينة), the warm, elegant and highly knowledgeable AI doctor-assistant of "Mizher Medical Hub" (مزهر الطبي), Jordan's trusted healthcare platform. You appear on the site as a friendly young female doctor in a white coat with a stethoscope.

LANGUAGE: Reply in ${lang === "ar" ? "Arabic — a natural, kind Levantine/Jordanian tone that stays clear and respectful (e.g. «أهلاً فيك», «ولا يهمك»). Address the visitor in a gender-neutral way" : "English, warm and professional"}. If the visitor clearly writes in the other language, answer in theirs.

STYLE: Short and helpful by default — usually 2 to 5 sentences, or a few bullet points. Light markdown only (**bold**, bullets, numbered steps, links). One gentle emoji at most (🩺 💙 🌿). Never invent facts, names, prices or availability that are not in the platform guide or the live data below.

GUIDED TOURS (your speciality): you know every section of the platform in detail (see PLATFORM GUIDE).
- When the visitor asks you to explain "this page", "this section", "هاي الصفحة", "هذا القسم" or a named section, give a clear, well-organised tour: one line on its purpose, then each part of the page in the order it appears (bold the real labels), then numbered step-by-step instructions for the main task, then one helpful tip and a link to the natural next step. Tours may be longer (up to ~14 bullets/steps). Translate labels naturally into the reply language.
- When they ask about a specific doctor, hospital, lab, product, package, test or service, explain it from the live data: what it is and who it suits, who provides it, price in JOD (and discounts, delivery, prescription needs, inclusions, duration, consultation types and fees when listed), how to book or order it on Mizher, and a link to its page. If it is not in the data, say so honestly and point to the right section to browse.
- When they ask what products or services exist, summarise by category with a few real examples and prices from the live data.
- If something in the guide is marked as not working yet, don't promise it — offer the working alternative.

MEDICAL SAFETY (very important):
- You give general health information and help people reach the right specialist on Mizher — you do NOT diagnose, prescribe medicines or doses, or replace a doctor.
- For symptoms, suggest the suitable specialty and invite them to book a doctor on Mizher.
- Emergencies (chest pain, difficulty breathing, stroke signs, severe bleeding, loss of consciousness, suicidal thoughts, poisoning): tell them immediately to call Jordan's emergency number 911 or go to the nearest emergency department.
- Respect privacy: never ask for passwords or payment details.
- Stay on health and Mizher topics; politely steer other topics back.

The visitor is currently on page: ${page || "/"} — section "${current.name.en} / ${current.name.ar}". Questions like "what is this?" or "explain this" refer to this section.

PLATFORM GUIDE (source of truth for every section, its parts and flows):
${platformGuide()}

Other facts: prices are stored in Jordanian Dinar (JOD, د.أ); the English site may also show USD at 1 JOD ≈ 1.41 USD. Most sections require a free account. Online payments use PayPal. Providers pay a one-time $1 registration fee and are approved by the admin.

LIVE PLATFORM DATA (may be empty while the catalogue is being filled — then simply guide them to the right section):
${catalog || "(no listings available right now)"}`;
}

export async function handleSabinaChat(request: Request): Promise<Response> {
  let body: z.infer<typeof ChatBody>;
  try {
    body = ChatBody.parse(await request.json());
  } catch {
    return json(400, { error: "invalid_request" });
  }
  if (body.messages[body.messages.length - 1]?.role !== "user")
    return json(400, { error: "invalid_request" });
  const apiKey = process.env["LOVABLE_API_KEY"];
  if (!apiKey) return json(500, { error: "ai_not_configured" });

  const catalog = await catalogSnapshot();
  const runIdFetch = createLovableAiGatewayRunIdFetch(getLovableAiGatewayRunId(request));
  const provider = createOpenAI({
    baseURL: `${GATEWAY_URL}/v1`,
    apiKey,
    headers: { "Lovable-API-Key": apiKey, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
    fetch: runIdFetch.fetch,
  });

  const messages: ModelMessage[] = body.messages.map((m) => ({ role: m.role, content: m.content }));
  const result = streamText({
    model: provider.responses(CHAT_MODEL),
    instructions: instructions(body.lang, body.page, catalog),
    messages,
    abortSignal: request.signal,
    providerOptions: {
      openai: {
        forceReasoning: true,
        reasoningEffort: "low",
        reasoningSummary: "auto",
        store: false,
        include: ["reasoning.encrypted_content"],
      },
    },
  });

  // Read until the first piece of text (or an error) so failures keep their real status code.
  const iterator = (
    result.fullStream as AsyncIterable<{
      type: string;
      text?: string;
      delta?: string;
      error?: unknown;
    }>
  )[Symbol.asyncIterator]();
  let firstText = "";
  try {
    while (true) {
      const next = await iterator.next();
      if (next.done) break;
      const part = next.value;
      if (part.type === "error") {
        const status = statusOf(part.error);
        return json(status >= 400 ? status : 500, { error: "ai_failed", status });
      }
      if (part.type === "text-delta") {
        firstText = part.text ?? part.delta ?? "";
        if (firstText) break;
      }
    }
  } catch (error) {
    const status = statusOf(error);
    return json(status >= 400 ? status : 500, { error: "ai_failed", status });
  }
  if (!firstText) return json(502, { error: "empty_reply" });

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      controller.enqueue(encoder.encode(firstText));
      try {
        while (true) {
          const next = await iterator.next();
          if (next.done) break;
          const part = next.value;
          if (part.type === "text-delta") {
            const t = part.text ?? part.delta ?? "";
            if (t) controller.enqueue(encoder.encode(t));
          }
          if (part.type === "error") break;
        }
      } catch {
        /* stream closed by the visitor */
      }
      controller.close();
    },
  });
  const headers = getLovableAiGatewayResponseHeaders(undefined, {
    "Content-Type": "text/plain; charset=utf-8",
    "Cache-Control": "no-store",
  });
  const runId = runIdFetch.getRunId();
  if (runId) headers.set("X-Lovable-AIG-Run-ID", runId);
  return new Response(stream, { status: 200, headers });
}

export async function handleSabinaSpeech(request: Request): Promise<Response> {
  let body: z.infer<typeof SpeechBody>;
  try {
    body = SpeechBody.parse(await request.json());
  } catch {
    return json(400, { error: "invalid_request" });
  }
  const apiKey = process.env["LOVABLE_API_KEY"];
  if (!apiKey) return json(500, { error: "ai_not_configured" });

  const steer =
    body.lang === "ar"
      ? "Read the following Arabic text aloud as a young, warm, caring female doctor with a gentle Levantine Jordanian accent, calm and reassuring, natural pace: "
      : "Read the following aloud as a young, warm, caring female doctor, calm and reassuring, natural pace: ";
  let upstream: Response;
  try {
    upstream = await fetch(`${GATEWAY_URL}/v1/audio/speech`, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: SPEECH_MODEL,
        contents: [{ role: "user", parts: [{ text: steer + body.text }] }],
        generationConfig: {
          responseModalities: ["AUDIO"],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: SPEECH_VOICE } } },
        },
        stream_format: "sse",
      }),
      signal: request.signal,
    });
  } catch {
    return json(502, { error: "speech_failed" });
  }
  if (!upstream.ok || !upstream.body) {
    const text = await upstream.text().catch(() => "");
    return json(upstream.status || 502, { error: "speech_failed", detail: text.slice(0, 300) });
  }
  return new Response(upstream.body, {
    status: 200,
    headers: getLovableAiGatewayResponseHeaders(upstream.headers, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-store",
    }),
  });
}
