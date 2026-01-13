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

function MessageBubble({ msg, onTranslate }: { msg: Message, onTranslate: () => void }) {
  return (
    <div className={`mb-4 flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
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

        {msg.role === "model" && (
          <div className="mt-3 pt-2 border-t border-white/5">
            <button 
              onClick={onTranslate}
              className="text-[10px] text-indigo-400 hover:text-indigo-300 font-bold uppercase tracking-widest transition-colors"
            >
              {msg.showTranslation ? "Show Original" : (msg.translation ? "Show Translation" : "Translate")}
            </button>
            {msg.showTranslation && (
              <div className="mt-2 text-sm text-slate-400 italic bg-black/20 p-2 rounded border-l-2 border-indigo-500 animate-in fade-in slide-in-from-top-1">
                {msg.translation || "Translating..."}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function ChatMessages({ messages, isLoading, onClear, onFinish, onTranslate }: { 
  messages: Message[], 
  isLoading: boolean,
  onClear: () => void,
  onFinish: () => void,
  onTranslate: (index: number) => void
}) {
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, isLoading])

  return (
    <div className="relative flex-1 bg-slate-900 rounded-2xl p-4 overflow-y-auto mb-4 border border-slate-800 shadow-2xl">
      {messages.length > 0 && (
        <div className="absolute top-4 left-4 flex gap-2 z-10">
          <button onClick={onFinish} className="text-[10px] bg-indigo-600 hover:bg-indigo-500 text-white px-2 py-1 rounded transition-colors uppercase font-bold shadow-md">
            Get Score ⭐
          </button>
          <button onClick={onClear} className="text-[10px] bg-slate-800 hover:bg-red-900/40 text-slate-400 hover:text-red-400 border border-slate-700 px-2 py-1 rounded transition-colors uppercase font-bold">
            Clear
          </button>
        </div>
      )}

      {messages.length === 0 && (
        <p className="text-center text-slate-500 mt-10 italic">Say "Hello" to start!</p>
      )}

      {messages.map((msg, index) => (
        <MessageBubble key={index} msg={msg} onTranslate={() => onTranslate(index)} />
      ))}

      {isLoading && (
        <div className="text-indigo-400 animate-pulse text-xs font-bold ml-2">Tutor is thinking...</div>
      )}
      <div ref={messagesEndRef} />
    </div>
  )
}