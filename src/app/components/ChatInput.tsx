"use client"

interface ChatInputProps {
  input: string;
  setInput: (v: string) => void;
  onSend: () => void;
  disabled: boolean;
}

export function ChatInput({ input, setInput, onSend, disabled }: ChatInputProps) {
  return (
    <div className="flex gap-2 bg-slate-900/50 p-1 rounded-xl">
      <input
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && onSend()}
        placeholder="Type your sentence in English..."
        className="flex-1 p-3 rounded-lg bg-slate-800 border border-slate-700 focus:outline-none focus:border-indigo-500 transition-all text-slate-100 placeholder-slate-500"
        disabled={disabled}
      />
      <button
        onClick={onSend}
        disabled={disabled}
        className="bg-indigo-600 hover:bg-indigo-500 px-6 py-3 rounded-lg font-bold disabled:opacity-50 transition-all active:scale-95 shadow-lg"
      >
        Send
      </button>
    </div>
  )
}