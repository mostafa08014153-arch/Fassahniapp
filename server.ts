import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialized Gemini Client
let aiClient: any = null;
function getAI() {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
      console.warn("GEMINI_API_KEY is not defined or is placeholder. Using fallback generation.");
      return null;
    }
    try {
      aiClient = new GoogleGenAI({ apiKey });
    } catch (e) {
      console.error("Failed to initialize GoogleGenAI client:", e);
      return null;
    }
  }
  return aiClient;
}

// Outing Generator using Gemini API
app.post("/api/generate-outing", async (req, res) => {
  const { category, area, budget, style, indoorOutdoor, promptText } = req.body;

  const ai = getAI();
  if (!ai) {
    // Elegant fallback simulation
    return res.json({
      success: true,
      mode: "mock",
      recommendation: {
        name: `خروجة مميزة في ${area || "القاهرة"}`,
        description: `بناءً على طلبك لـ ${category || "مكان عشوائي"} بميزانية ${budget || "متوسطة"} وتناسب ${style || "الأصدقاء"} في الهواء ${indoorOutdoor === "outdoor" ? "المفتوح" : "المغلق"}، نقترح عليك زيارة مكان دافئ ومريح يعبر عن التقاليد المصرية مع لمسة عصرية رائعة.`,
        itinerary: [
          "الوصول في تمام الساعة 5:00 مساءً والاستمتاع بالمشروب الترحيبي.",
          "طلب الوجبة الرئيسية وتجربة الأطباق المحلية الشهيرة.",
          "التقاط بعض الصور التذكارية الجميلة مع الأصدقاء.",
          "إنهاء السهرة بكوب من الشاي بالنعناع مع الاستماع لموسيقى شرقية هادئة."
        ],
        tips: "يُفضل الحجز المسبق خاصة في عطلة نهاية الأسبوع لتجنب الانتظار.",
        estimatedCost: `${budget === "economic" ? "50 - 150" : budget === "moderate" ? "200 - 450" : "600+"} جنيه للفرد`
      }
    });
  }

  try {
    const prompt = `أنت خبير سياحة وترفيه مصري محلي ومستشار لتطبيق "فسّحني".
نريد اقتراح خروجة مفصلة بنكهة مصرية أصيلة وبأسلوب ترويجي جذاب بناءً على المعطيات التالية:
1. التصنيف: ${category || "أي مكان"}
2. المنطقة الجغرافية: ${area || "أي مكان في مصر"}
3. الميزانية المتوقعة: ${budget || "أي ميزانية"}
4. طبيعة الرفقة: ${style || "أي رفقة (عائلية/أصدقاء/فردي)"}
5. طبيعة المكان: ${indoorOutdoor || "مفتوح أو مغلق"}
${promptText ? `6. تفاصيل إضافية من المستخدم: ${promptText}` : ""}

الرجاء إرجاع النتيجة ككائن JSON نظيف يحتوي على:
- name: اسم المكان المقترح (يكون جذاب ومناسب للمنطقة)
- description: وصف مشوق للمكان ومميزاته بنبرة ترحيبية مصرية دافئة ولطيفة (باللغة العربية).
- itinerary: قائمة من 3-4 خطوات لبرنامج مقترح للمستخدم هناك (بالعربية).
- tips: نصيحة ذكية خاصة بهذا المكان (مثال: أفضل وقت للزيارة، طبق مميز لتجربته، موقف السيارات، إلخ).
- estimatedCost: تقدير واقعي للتكلفة بالجنيه المصري للفرد.

تأكد من إرجاع JSON نظيف فقط بدون أي علامات markdown إضافية مثل \`\`\`json.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });

    let text = response.text || "";
    // Clean markdown code fence blocks if returned by Gemini
    text = text.replace(/```json/gi, "").replace(/```/g, "").trim();
    const result = JSON.parse(text);

    res.json({
      success: true,
      mode: "ai",
      recommendation: result
    });
  } catch (error: any) {
    console.error("Gemini Generation Error:", error);
    res.json({
      success: true, // Always return success true for graceful fallback presentation
      error: error.message,
      mode: "fallback",
      recommendation: {
        name: `خروجة مميزة في ${area || "مصر"}`,
        description: `بناءً على تفضيلاتك لـ خروجة الـ ${category || "المطلوبة"}، نقترح عليك زيارة مكان رائع يعطيك إحساساً بالراحة والطابع المصري الجميل.`,
        itinerary: [
          "الوصول والاستقرار للتمتع بأجواء المكان الرائعة.",
          "طلب مشروبك المصري المفضل (شاي بالنعناع أو قهوة مضبوطة).",
          "المشي والاسترخاء في الأنحاء المحيطة والتقاط الصور التذكارية."
        ],
        tips: "تأكد من مراجعة مواعيد العمل الرسمية والطقس قبل التحرك.",
        estimatedCost: "حسب الاستهلاك الشخصي"
      }
    });
  }
});

// Mock database for Place Submissions & Custom Lists in Express State
// (persisted for the current container runtime instance)
const placeSubmissions: any[] = [];
const customLists: any[] = [
  { id: "lst1", name: "Date Places - أماكن ديت", icon: "Heart", count: 3, items: [] },
  { id: "lst2", name: "Best Coffee - أفضل قهوة", icon: "Coffee", count: 4, items: [] },
  { id: "lst3", name: "Weekend Trips - رحلات الويكند", icon: "Compass", count: 2, items: [] },
  { id: "lst4", name: "Work Spots - أماكن للمذاكرة", icon: "Laptop", count: 5, items: [] }
];

app.get("/api/submissions", (req, res) => {
  res.json(placeSubmissions);
});

app.post("/api/submissions", (req, res) => {
  const newSubmission = {
    id: `sub_${Date.now()}`,
    status: "pending",
    createdAt: new Date().toISOString(),
    ...req.body
  };
  placeSubmissions.push(newSubmission);
  res.json({ success: true, submission: newSubmission });
});

app.post("/api/submissions/:id/approve", (req, res) => {
  const { id } = req.params;
  const subIndex = placeSubmissions.findIndex((s) => s.id === id);
  if (subIndex > -1) {
    placeSubmissions[subIndex].status = "approved";
    res.json({ success: true, submission: placeSubmissions[subIndex] });
  } else {
    res.status(404).json({ success: false, error: "Submission not found" });
  }
});

app.post("/api/submissions/:id/reject", (req, res) => {
  const { id } = req.params;
  const subIndex = placeSubmissions.findIndex((s) => s.id === id);
  if (subIndex > -1) {
    placeSubmissions[subIndex].status = "rejected";
    res.json({ success: true, submission: placeSubmissions[subIndex] });
  } else {
    res.status(404).json({ success: false, error: "Submission not found" });
  }
});

async function runExpress() {
  // Vite integration
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Fassahni Express + Vite server is running on http://localhost:${PORT}`);
  });
}

runExpress();
