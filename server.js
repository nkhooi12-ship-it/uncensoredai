import "dotenv/config";
import express from "express";
import OpenAI from "openai";

const app = express();
app.use(express.json({ limit: "1mb" }));
app.use(express.static("public"));

const required = ["AI_BASE_URL", "AI_API_KEY", "AI_MODEL"];
const missing = required.filter((key) => !process.env[key]);
if (missing.length) {
  console.error(`Missing environment variables: ${missing.join(", ")}`);
  process.exit(1);
}

const client = new OpenAI({
  baseURL: process.env.AI_BASE_URL,
  apiKey: process.env.AI_API_KEY
});

app.post("/api/chat", async (req, res) => {
  try {
    const messages = req.body?.messages;
    if (!Array.isArray(messages) || messages.length === 0 ||
        messages.length > 30 ||
        messages.some(m => !["user", "assistant"].includes(m.role) ||
          typeof m.content !== "string" || m.content.length > 6000)) {
      return res.status(400).json({ error: "Tin nhắn không hợp lệ." });
    }

    const completion = await client.chat.completions.create({
      model: process.env.AI_MODEL,
      messages
    });

    res.json({ reply: completion.choices?.[0]?.message?.content ?? "" });
  } catch (error) {
    console.error("Chat API error:", error?.message || error);
    res.status(502).json({
      error: "Không gọi được AI. Hãy kiểm tra API key, model và endpoint."
    });
  }
});

const port = Number(process.env.PORT || 3000);
app.listen(port, () => console.log(`uncensoredai is running on port ${port}`));
