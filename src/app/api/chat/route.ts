import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { history, message } = await req.json();
    const apiKey = process.env.GROQ_API_KEY;

    if (!apiKey) {
      return NextResponse.json({ error: "Chave da Groq não configurada" }, { status: 500 });
    }

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile", // Modelo potente e gratuito
        messages: [
          {
            role: "system",
            content: "You are an English Tutor. Use **bold** for corrections and *italics* for grammar rules. Format: **CORRECTION:**, **EXPLANATION:**, **BETTER WAY:**. Respond in English."
          },
          // Converte o histórico do formato Gemini para o formato OpenAI/Groq
          ...history.map((m: any) => ({
            role: m.role === "user" ? "user" : "assistant",
            content: m.parts[0].text
          })),
          { role: "user", content: message }
        ],
        temperature: 0.7,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json({ error: data.error?.message || "Erro na Groq" }, { status: response.status });
    }

    // Retorna no formato que seu frontend já entende (data.response)
    return NextResponse.json({ response: data.choices[0].message.content });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}