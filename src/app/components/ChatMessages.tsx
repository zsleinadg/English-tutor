"use client"

import { useEffect, useRef } from "react"
import { Message } from "./ChatInterface"

const formatMarkdown = (text: string) => {
  return text.split("\n").map((line, i) => {
    const parts = line.split(/(\*\*.*?\*\*)/g)
    return (
      <span key={i} className="block min-h-4 mb-1">
        {parts.map((part, j) => {
          if (part.startsWith("**") && part.endsWith("**")) {
            return (
              <strong key={j} className="font-extrabold text-cyan-400">
                {part.slice(2, -2)}
              </strong>
            )
          }
          const italicParts = part.split(/(\*.*?\*)/g);
          return italicParts.map((iPart, k) => {
            if (iPart.startsWith("*") && iPart.endsWith("*")) {
              return <em key={k} className="italic text-amber-200">{iPart.slice(1, -1)}</em>
            }
            return <span key={k} className="text-slate-100">{iPart}</span>
          })
        })}
      </span>
    )
  })
}

export function ChatMessages({ messages, isLoading }: { messages: Message[], isLoading: boolean }) {
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, isLoading])

  return (
    <div className="flex-1 bg-slate-900 rounded-2xl p-4 overflow-y-auto mb-4 border border-slate-800 shadow-2xl">
      {messages.length === 0 && (
        <p className="text-center text-slate-500 mt-10 italic">Say "Hello" to start!</p>
      )}

      {messages.map((msg, index) => (
        <div key={index} className={`mb-4 flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
          <div className={`max-w-[85%] rounded-2xl p-3 shadow-lg ${
            msg.role === "user" 
              ? "bg-indigo-600 text-white rounded-tr-none" 
              : "bg-slate-800 border border-slate-700 text-slate-100 rounded-tl-none"
          }`}>
            <strong className="block text-[10px] opacity-50 mb-1 tracking-widest uppercase font-black border-b border-white/10 pb-1">
              {msg.role === "user" ? "Student" : "Tutor"}
            </strong>
            <div className="text-[15px] leading-relaxed">
              {formatMarkdown(msg.parts[0].text)}
            </div>
          </div>
        </div>
      ))}

      {isLoading && (
        <div className="text-indigo-400 animate-pulse text-xs font-bold ml-2">Tutor is thinking...</div>
      )}
      <div ref={messagesEndRef} />
    </div>
  )
}