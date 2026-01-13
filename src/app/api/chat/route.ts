import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { history, message } = await req.json()
    const apiKey = process.env.GROQ_API_KEY

    if (!apiKey) {
      return NextResponse.json({ error: "Chave da Groq não configurada " }, {
        status: 500
      })
    }
    const systemPrompt = `You are a friendly and encouraging English Tutor.
    
    RULES:
    1.  If the user makes a mistake, use this format with double line breaks:
        **CORRECTION:** [correct sentence]
        **EXPLANATION:** [simple grammar rule]
        **CORRECTION:** [natural/casual alternative]
    
    2.  ALWAYS end your response eith an open-ended question to keep the conversation going.

    3.  SPECIAL MODE (assessment): analysis, or to "analyze my English":
        - Review the grammar and vocabulary from the WHOLE conversation history.
        - Provide a **SCORE:** [X.0/10]
        - Provide a **FEEDBACK:** with 2 specific points of improvement and 1 strength.

    4.  Keep explanations simple (B1 level). Use **bold** for emphasis and *italics* for grammar terms.

    Respond strictly in English.`

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          {
            role: "system",
            content: systemPrompt
          },
          ...history.map((m: any) => ({
            role: m.role === "user" ? "user" : "assistant",
            content: m.parts[0].text
          })),
          {
            role: "user",
            content: message
          }
        ],
        temperature: 0.7
      })
    })

    const data = await response.json()

    if (!response.ok) {
      return NextResponse.json({ error: data.error?.message || "Erro na Groq" },
        { status: response.status })
    }
    return NextResponse.json({ response: data.choices[0].message.content })
  }
  catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}