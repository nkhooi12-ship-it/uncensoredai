import "dotenv/config";
import express from "express";
import OpenAI from "openai";

const app = express();
app.use(express.json({ limit: "1mb" }));

const client = new OpenAI({
  baseURL: process.env.AI_BASE_URL,
  apiKey: process.env.AI_API_KEY
});

app.post("/api/chat", async (req, res) => {
  try {
    const messages = req.body.messages;

    if (!Array.isArray(messages)) {
      return res.status(400).json({ error: "Tin nhắn không hợp lệ" });
    }

    const response = await client.chat.completions.create({
      model: process.env.AI_MODEL || "uncensored",
      messages
    });

    res.json({
      reply: response.choices[0].message.content
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ error: "Lỗi kết nối AI" });
  }
});

app.get("/", (req, res) => {
  res.sendFile(process.cwd() + "/index.html");
});

app.get("/app.js", (req, res) => {
  res.sendFile(process.cwd() + "/app.js");
});

app.get("/style.css", (req, res) => {
  res.sendFile(process.cwd() + "/style.css");
});

app.listen(process.env.PORT || 3000);
