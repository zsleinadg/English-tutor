"use client"

import { useEffect, useState } from "react"
import { ChatMessages } from "./ChatMessages"
import { ChatInput } from "./ChatInput"

export type Message = {
  role: "user" | "model";
  parts: [{ text: string }];
  translation?: string;
  showTranslation?: boolean;
};

export function ChatInterface() {
  const [input, setInput] = useState("")
  const [messages, setMessages] = useState<Message[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    const saved = localStorage.getItem("@EnglishTutor:history")
    if (saved) setMessages(JSON.parse(saved))
    setMounted(true)
  }, [])

  useEffect(() => {
    if (mounted) {
      localStorage.setItem("@EnglishTutor:history", JSON.stringify(messages))
    }
  }, [messages, mounted])

  const handleTranslate = async (index: number) => {
    const newMessages = [...messages];
    const msg = newMessages[index];

    if (msg.translation) {
      newMessages[index] = { ...msg, showTranslation: !msg.showTranslation };
      setMessages(newMessages);
      return;
    }

    newMessages[index] = { ...msg, showTranslation: true };
    setMessages([...newMessages]);

    try {
      const response = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: msg.parts[0].text }),
      });

      const data = await response.json();

      newMessages[index] = {
        ...newMessages[index],
        translation: data.translation || data.translatedText
      };
      setMessages([...newMessages]);
    } catch (err) {
      console.error("Translation error", err);
      newMessages[index].showTranslation = false;
      setMessages([...newMessages]);
    }
  };

  const clearChat = () => {
    if (confirm("Clear all messages?")) {
      setMessages([])
      localStorage.removeItem("@EnglishTutor:history")
    }
  }

  const handleSendMessage = async (directText?: string) => {
    const textToSend = directText || input
    if (!textToSend.trim() || isLoading) return

    const userMessage: Message = {
      role: "user",
      parts: [{ text: textToSend }],
    }

    const isAssessment = directText?.includes("analyze") || directText?.includes("SCORE");

    setMessages((prev) => [...prev, userMessage])
    if (!directText) setInput("")
    setIsLoading(true)

    try {
      const historyPayload = messages
        .filter(msg => isAssessment ? msg.role === "user" : true)
        .map((msg) => ({
          role: msg.role,
          parts: [{ text: msg.parts[0].text }],
        }))

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          history: historyPayload,
          message: textToSend,
        }),
      })

      const data = await response.json()
      if (!response.ok) throw new Error(data.error || "Server error")

      setMessages((prev) => [...prev, { role: "model", parts: [{ text: data.response }] }])
    } catch (err: any) {
      alert(err.message || "Unexpected error")
    } finally {
      setIsLoading(false)
    }
  }

  if (!mounted) return <div className="flex-1 bg-slate-900 rounded-2xl mb-4 animate-pulse" />

  return (
    <>
      <ChatMessages
        messages={messages}
        isLoading={isLoading}
        onClear={clearChat}
        onTranslate={handleTranslate}
        onFinish={() => handleSendMessage("Please analyze my English in this session based ONLY on my messages. Give me a SCORE (0-10) and brief feedback.")}
      />
      <ChatInput input={input} setInput={setInput} onSend={() => handleSendMessage()} disabled={isLoading} />
    </>
  )
}