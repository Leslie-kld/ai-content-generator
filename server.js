import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import Groq from "groq-sdk";
import { fileURLToPath } from "url";
import path from "path";

dotenv.config();

// ─── FIX: ES modules don't have __dirname built in ───────────────
// These two lines recreate it so we can reference the /public folder
const __filename = fileURLToPath(import.meta.url);
const __dirname  = path.dirname(__filename);

const app = express();

/* =========================
   MIDDLEWARE
========================= */
app.use(cors());
app.use(express.json());

// ─── KEY FIX: Serve the frontend ─────────────────────────────────
// This tells Express: "any file inside /public, send it directly"
// So when someone visits your Render URL they get public/index.html
app.use(express.static(path.join(__dirname, "public")));

/* =========================
   ENV CHECK (dev helper)
========================= */
console.log("🔑 GROQ KEY LOADED:", process.env.GROQ_API_KEY ? "YES" : "NO");

/* =========================
   GROQ CLIENT
========================= */
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

/* =========================
   HEALTH CHECK
========================= */
// The frontend calls this every 5s to show the green "Connected" dot
app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

/* =========================
   GENERATE ROUTE
========================= */
app.post("/generate", async (req, res) => {
  try {
    const { prompt, type = "text" } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required" });
    }

    const systemPrompts = {
      text:  "You are a professional AI content writer. Generate clear, engaging, well-structured content.",
      code:  "You are an expert software engineer. Return clean, well-commented, working code only.",
      image: "You are a creative director. Write detailed, vivid image generation prompts for tools like Midjourney or DALL-E.",
    };

    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: systemPrompts[type] || systemPrompts.text },
        { role: "user",   content: prompt },
      ],
      temperature: 0.7,
    });

    const result = completion.choices?.[0]?.message?.content;
    return res.json({ result });

  } catch (error) {
    console.error("🔥 ERROR:", error.message);
    return res.status(500).json({ error: error.message });
  }
});

/* =========================
   START SERVER
========================= */
// process.env.PORT is automatically set by Render
// We fall back to 3000 when running locally
const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`✅ Server running → http://localhost:${PORT}`);
});
