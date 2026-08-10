"use client";

import { useState } from "react";
import { Send, Sparkles } from "lucide-react";
import { api } from "@/lib/api";

interface ChatMessage {
  role: "user" | "model";
  content: string;
}

export function CityCopilot({ cityId }: { cityId: string }) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "model", content: "Ask me about traffic, air quality, power load, or anything else happening in this city right now." },
  ]);
  const [input, setInput] = useState("");
  const [conversationId, setConversationId] = useState<string | undefined>();
  const [sending, setSending] = useState(false);

  const send = async () => {
    const text = input.trim();
    if (!text || sending) return;

    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setInput("");
    setSending(true);

    try {
      const res = await api.ai.chat({ message: text, cityId, conversationId });
      setConversationId(res.conversationId);
      setMessages((prev) => [...prev, { role: "model", content: res.reply }]);
    } catch {
      setMessages((prev) => [...prev, { role: "model", content: "Sorry, I couldn't reach the AI service just now." }]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 space-y-3 overflow-y-auto uv-scroll px-4 py-3">
        {messages.map((m, i) => (
          <div key={i} className={m.role === "user" ? "text-right" : ""}>
            <div
              className={`inline-block max-w-[85%] rounded-lg px-3 py-2 text-xs leading-relaxed ${
                m.role === "user" ? "bg-signal/15 text-ink" : "bg-white/5 text-ink-muted"
              }`}
            >
              {m.content}
            </div>
          </div>
        ))}
        {sending && <p className="text-xs text-ink-faint flex items-center gap-1"><Sparkles size={12} /> Thinking…</p>}
      </div>
      <div className="flex items-center gap-2 border-t border-void-border p-3">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Ask City Copilot…"
          className="flex-1 rounded-lg bg-void-rail border border-void-border px-3 py-2 text-xs text-ink placeholder:text-ink-faint focus:border-signal/50 focus:outline-none"
        />
        <button
          onClick={send}
          disabled={sending}
          className="flex h-8 w-8 items-center justify-center rounded-lg bg-signal text-void disabled:opacity-50"
        >
          <Send size={14} />
        </button>
      </div>
    </div>
  );
}
