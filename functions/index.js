const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");

const geminiKey = defineSecret("GEMINI_API_KEY");

exports.summarizeLesson = onCall({
  region: "europe-west1",
  secrets: [geminiKey],
  timeoutSeconds: 60,
  maxInstances: 5
}, async (request) => {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "سجل الدخول أولًا.");
  }
  const { grade, subject, lesson } = request.data || {};
  if (![grade, subject, lesson].every(
    x => typeof x === "string" && x.trim().length > 0 && x.length <= 120
  )) {
    throw new HttpsError("invalid-argument", "أدخل الصف والمادة واسم الدرس.");
  }
  try {
    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": geminiKey.value()
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{
            text: "أنت مدرس مساعد. قدم ملخصًا فعليًا بالعربية مناسبًا للصف، يشمل التعريفات والقواعد والأفكار الأساسية وأمثلة محلولة وخمسة أسئلة بإجاباتها. لا تختلق تفاصيل خاصة بالكتاب. وضح إن كان عنوان الدرس غير كاف."
          }] },
          contents: [{ role: "user", parts: [{
            text: JSON.stringify({ grade, subject, lesson })
          }] }],
          generationConfig: { maxOutputTokens: 4096 }
        }),
        signal: AbortSignal.timeout(50000)
      }
    );
    if (response.status === 429) {
      throw new HttpsError("resource-exhausted", "بلغت الخدمة حد الاستخدام. حاول لاحقًا.");
    }
    if (!response.ok) {
      throw new HttpsError("unavailable", "خدمة التلخيص غير متاحة حاليًا.");
    }
    const data = await response.json();
    const summary = (data.candidates?.[0]?.content?.parts || [])
      .filter(p => !p.thought && typeof p.text === "string")
      .map(p => p.text).join("\n").trim();
    if (!summary) throw new HttpsError("internal", "لم يتم إنشاء ملخص.");
    return { summary };
  } catch (error) {
    if (error instanceof HttpsError) throw error;
    throw new HttpsError("unavailable", "تعذر توليد الملخص الآن.");
  }
});
