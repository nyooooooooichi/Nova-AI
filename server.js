require("dotenv").config();

const express = require("express");
const path = require("path");
const OpenAI = require("openai");

const app = express();
const PORT = process.env.PORT || 3000;

app.disable("x-powered-by");
app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    configured: Boolean(process.env.OPENAI_API_KEY),
    model: process.env.OPENAI_MODEL || "gpt-5.5"
  });
});

app.post("/api/chat", async (req, res) => {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: "AIの接続設定がまだ完了していません。サーバーにAPIキーを設定してください。"
    });
  }

  const messages = req.body?.messages;
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > 30) {
    return res.status(400).json({ error: "メッセージ形式が正しくありません。" });
  }

  const safeMessages = [];
  for (const item of messages) {
    if (!item || !["user", "assistant"].includes(item.role) || typeof item.content !== "string") {
      return res.status(400).json({ error: "メッセージ形式が正しくありません。" });
    }
    const content = item.content.trim();
    if (!content || content.length > 12000) {
      return res.status(400).json({ error: "メッセージは1文字以上12,000文字以内で入力してください。" });
    }
    safeMessages.push({ role: item.role, content });
  }

  try {
    const client = new OpenAI({ apiKey });
    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-5.5",
      instructions: [
        "あなたはNOVA AIです。幅広い質問に、正確で誠実に回答してください。",
        "不確かな情報は断定せず、必要に応じて不確かであることを説明してください。",
        "ユーザーの言語に合わせて回答し、読みやすく整理してください。"
      ].join("\n"),
      input: safeMessages,
      store: false
    });

    res.json({ reply: response.output_text || "回答を生成できませんでした。" });
  } catch (error) {
    console.error("NOVA AI request failed:", error?.status || "", error?.message || error);
    const status = error?.status === 401 ? 502 : 502;
    res.status(status).json({
      error: error?.status === 401
        ? "APIキーを認証できませんでした。サーバーのAPIキー設定を確認してください。"
        : "AIとの通信中にエラーが発生しました。API設定や利用状況を確認してください。"
    });
  }
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`NOVA AI is running on port ${PORT}`);
});
