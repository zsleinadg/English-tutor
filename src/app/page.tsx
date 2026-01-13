import { ChatInterface } from "./components/ChatInterface"

export default function Hone() {
  return (
    <main className="flex min-h-screen flex-col items-center bg-slate-950 text-white p-4">
      <div className="w-full max-w-2xl flex-1 flex flex-col">
        <header className="sticky top-0 z-50 bg-slate-950/80 backdrop-blur-md py-4 mb-4 text-center">
          <h1 className="text-3xl font-black text-indigo-400 tracking-tight">
            English Tutor <span className="text-white">AI</span> 🎓
          </h1>
          <p className="text-slate-400 text-sm font-medium">
            Practice English and receive corrections in real time.
          </p>
        </header>
        <ChatInterface />
      </div>
    </main>
  )
}