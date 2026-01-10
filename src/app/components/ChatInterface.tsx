"use client"

import { useState } from "react"
import { ChatMessages } from "./ChatMessages"
import { ChatInput } from "./ChatInput"

export type Message = {
  role: "user" | "model";
  parts: [{ text: string }]
};

export function ChatInterface() {
  const [input, setInput] = useState("")
  const [messages, setMessages] = useState<Message[]>([])
  const [isLoading, setIsLoading] = useState(false)

  const handleSendMessage = async () => {
    if (!input.trim() || isLoading) return

    const userText = input;
    const userMessage: Message = {
      role: "user",
      parts: [{ text: userText }],
    }

    setMessages((prev) => [...prev, userMessage])
    setInput("")
    setIsLoading(true)

    try {
      const historyPayload = messages.map((msg) => ({
        role: msg.role,
        parts: [{ text: msg.parts[0].text }],
      }))

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          history: historyPayload,
          message: userText,
        }),
      })

      const data = await response.json()
      if (!response.ok) throw new Error(data.error || "Server error")

      const botMessage: Message = {
        role: "model",
        parts: [{ text: data.response }],
      }

      setMessages((prev) => [...prev, botMessage])
    } catch (err: any) {
      console.error("FRONTEND ERROR:", err)
      alert(err.message || "Unexpected error")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      <ChatMessages messages={messages} isLoading={isLoading} />
      <ChatInput 
        input={input} 
        setInput={setInput} 
        onSend={handleSendMessage} 
        disabled={isLoading} 
      />
    </>
  )
}