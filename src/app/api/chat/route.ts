import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { history, message } = await req.json();
    const apiKey = process.env.GOOGLE_API_KEY;

    if (!apiKey) return NextResponse.json({ error: "API Key missing" }, { status: 500 });

    const MODEL_NAME = "gemini-2.5-flash-lite"; 

    const contents = [
      {
        role: "user",
        parts: [{ text: "System: You are an English Tutor. Use **bold** for corrections and *italics* for grammar rules. Format: **CORRECTION:**, **EXPLANATION:**, **BETTER WAY:**. Respond in English." }]
      },
      {
        role: "model",
        parts: [{ text: "Understood. I will help you practice English with clear formatting." }]
      },
      ...history.map((m: any) => ({
        role: m.role === "user" ? "user" : "model",
        parts: [{ text: m.parts[0].text }]
      })),
      { role: "user", parts: [{ text: message }] }
    ];

    const url = `https://generativelanguage.googleapis.com/v1/models/${MODEL_NAME}:generateContent?key=${apiKey}`;

    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents, generationConfig: { temperature: 0.7 } }),
    });

    const data = await response.json();
    if (!response.ok) return NextResponse.json({ error: data.error?.message }, { status: response.status });

    return NextResponse.json({ response: data.candidates[0].content.parts[0].text });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}