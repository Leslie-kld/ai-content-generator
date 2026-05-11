import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import Groq from "groq-sdk";

dotenv.config();

const app = express();

/* =========================
   MIDDLEWARE
========================= */
app.use(cors());
app.use(express.json());

/* =========================
   ENV CHECK
========================= */
console.log("🔑 GROQ KEY LOADED:", process.env.GROQ_API_KEY ? "YES" : "NO");

/* =========================
   GROQ CLIENT
========================= */
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

/* =========================
   ROOT
========================= */
app.get("/", (req, res) => {
  res.json({
    message: "AI Content Generator API is running",
    endpoints: {
      health: "/health",
      generate: "/generate (POST)",
    },
  });
});

/* =========================
   HEALTH CHECK
========================= */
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

    let systemPrompt = "You are a helpful AI assistant.";

    if (type === "text") {
      systemPrompt = "You are a professional AI writer.";
    } else if (type === "code") {
      systemPrompt = "You are an expert software engineer.";
    } else if (type === "image") {
      systemPrompt = "You create cinematic AI image prompts.";
    }

    const completion = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: prompt },
      ],
      temperature: 0.7,
    });

    const result = completion.choices?.[0]?.message?.content;

    return res.json({ result });

  } catch (error) {
    console.error("🔥 ERROR:", error);
    return res.status(500).json({ error: error.message });
  }
});

/* =========================
   START SERVER
========================= */
const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});