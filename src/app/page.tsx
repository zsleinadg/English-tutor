"use client";

import { useState, useEffect, useRef } from "react";

type Message = {
  role: "user" | "model";
  parts: [{ text: string }];
};

const formatMarkdown = (text: string) => {
  return text.split("\n").map((line, i) => {
    const parts = line.split(/(\*\*.*?\*\*)/g);
    return (
      <span key={i} className="block min-h-4 mb-1">
        {parts.map((part, j) => {
          if (part.startsWith("**") && part.endsWith("**")) {
            return (
              <strong key={j} className="font-extrabold text-cyan-400">
                {part.slice(2, -2)}
              </strong>
            );
          }
          const italicParts = part.split(/(\*.*?\*)/g);
          return italicParts.map((iPart, k) => {
            if (iPart.startsWith("*") && iPart.endsWith("*")) {
              return <em key={k} className="italic text-amber-200">{iPart.slice(1, -1)}</em>;
            }
            return <span key={k} className="text-slate-100">{iPart}</span>;
          });
        })}
      </span>
    );
  });
};

export default function Home() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userText = input;
    const userMessage: Message = {
      role: "user",
      parts: [{ text: userText }],
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const historyPayload = messages.map((msg) => ({
        role: msg.role,
        parts: [{ text: msg.parts[0].text }],
      }));

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          history: historyPayload,
          message: userText,
        }),
      });

      let data: any = null;
      try {
        data = await response.json();
      } catch {
        throw new Error("Server did not return JSON");
      }

      if (!response.ok) {
        alert(data?.error || "Server error");
        return;
      }

      const botMessage: Message = {
        role: "model",
        parts: [{ text: data.response }],
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (err: any) {
      console.error("FRONTEND ERROR:", err);
      alert(err.message || "Unexpected error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center bg-slate-950 text-white p-4">
      <div className="w-full max-w-2xl flex-1 flex flex-col">
        <header className="mb-4 text-center">
          <h1 className="text-3xl font-black text-indigo-400 tracking-tight">
            English Tutor <span className="text-white">AI</span> 🎓
          </h1>
          <p className="text-slate-400 text-sm font-medium">
            Practice English and receive corrections in real time.
          </p>
        </header>

        <div className="flex-1 bg-slate-900 rounded-2xl p-4 overflow-y-auto mb-4 border border-slate-800 shadow-2xl">
          {messages.length === 0 && (
            <p className="text-center text-slate-500 mt-10 italic">
              Say "Hello" to start!
            </p>
          )}

          {messages.map((msg, index) => (
            <div
              key={index}
              className={`mb-4 flex ${
                msg.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`max-w-[85%] rounded-2xl p-3 shadow-lg ${
                  msg.role === "user"
                    ? "bg-indigo-600 text-white rounded-tr-none"
                    : "bg-slate-800 border border-slate-700 text-slate-100 rounded-tl-none"
                }`}
              >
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
            <div className="text-indigo-400 animate-pulse text-xs font-bold ml-2">
              Tutor is thinking...
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        <div className="flex gap-2 bg-slate-900/50 p-1 rounded-xl">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
            placeholder="Type your sentence in English..."
            className="flex-1 p-3 rounded-lg bg-slate-800 border border-slate-700 focus:outline-none focus:border-indigo-500 transition-all text-slate-100 placeholder-slate-500"
            disabled={isLoading}
          />
          <button
            onClick={handleSendMessage}
            disabled={isLoading}
            className="bg-indigo-600 hover:bg-indigo-500 px-6 py-3 rounded-lg font-bold disabled:opacity-50 transition-all active:scale-95 shadow-lg"
          >
            Send
          </button>
        </div>
      </div>
    </main>
  );
}