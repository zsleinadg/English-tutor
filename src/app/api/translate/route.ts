import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { text } = await req.json()
    const apiKey = process.env.GROQ_API_KEY

    const systemPrompt = `You are a translator. Translate the text to Brazilian Portugues
    Return ONLY the translated text, no explanations`

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "llama-3.1-8b-instant",
        messages: [
          {
            role: "system",
            content: systemPrompt
          },
          {
            role: "user",
            content: text
          }
        ],
        temperature: 0.1
      })
    })
    const data = await response.json()
    return NextResponse.json({ translation: data.choices[0].message.content })
  }
  catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}