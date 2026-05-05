import { useRef, useEffect, useState, type KeyboardEvent } from "react";
import type { Message } from "@/pages/ChatPage";
import { RoleIcon } from "@/pages/ChatPage";
import MessageBubble from "./MessageBubble";

const STARTERS: Record<string, string[]> = {
  general: ["What's something most people don't know about black holes?", "Help me write a professional email declining a job offer", "Explain quantum computing like I'm 15"],
  writer: ["Help me write the opening paragraph of a thriller novel", "Give me 10 unique story premises", "How do I write compelling dialogue?"],
  coder: ["Write a Python script that scrapes a webpage", "Explain the difference between async/await and promises", "Review this code for bugs: ..."],
  business: ["How do I validate a startup idea quickly?", "Write a SWOT analysis template", "What's the best pricing strategy for a SaaS product?"],
  researcher: ["Summarize the current state of fusion energy research", "What does the research say about sleep and productivity?", "Compare different economic schools of thought"],
  language: ["Teach me the 20 most useful Spanish phrases for travel", "What's the difference between 'ser' and 'estar' in Spanish?", "How do I practice a new language effectively?"],
  math: ["Explain the intuition behind calculus derivatives", "Help me solve this equation: 3x² + 5x - 2 = 0", "What is Bayes' theorem and when do I use it?"],
};

interface Props {
  messages: Message[];
  isStreaming: boolean;
  roleMeta: { name: string; title: string; color: string; icon: string };
  onSend: (text: string) => void;
  isEmpty: boolean;
  currentRole: string;
  onRoleClick: () => void;
}

export default function ChatArea({ messages, isStreaming, roleMeta, onSend, isEmpty, currentRole, onRoleClick }: Props) {
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const starters = STARTERS[currentRole] || STARTERS.general;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const submit = () => {
    const text = input.trim();
    if (!text || isStreaming) return;
    setInput("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";
    onSend(text);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(); }
  };

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", minHeight: 0 }}>
      <div style={{ flex: 1, overflowY: "auto", padding: "24px 0" }}>
        {isEmpty ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", padding: "40px 24px", textAlign: "center" }}>
            <button onClick={onRoleClick}
              style={{ width: 72, height: 72, borderRadius: 20, background: `${roleMeta.color}15`, border: `2px solid ${roleMeta.color}40`, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 18, cursor: "pointer", transition: "transform 0.2s, box-shadow 0.2s" }}
              onMouseEnter={e => { (e.currentTarget.style.transform = "scale(1.06)"); (e.currentTarget.style.boxShadow = `0 0 24px ${roleMeta.color}40`); }}
              onMouseLeave={e => { (e.currentTarget.style.transform = "scale(1)"); (e.currentTarget.style.boxShadow = "none"); }}>
              <RoleIcon icon={roleMeta.icon} color={roleMeta.color} size={30} />
            </button>
            <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 4 }}>{roleMeta.name}</h2>
            <p style={{ fontSize: 13, color: roleMeta.color, fontWeight: 600, letterSpacing: 0.5, textTransform: "uppercase", marginBottom: 10 }}>{roleMeta.title}</p>
            <p style={{ fontSize: 14, color: "var(--text3)", maxWidth: 360, lineHeight: 1.6, marginBottom: 32 }}>Ask me anything — I'm ready to help.</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, width: "100%", maxWidth: 480 }}>
              {starters.map(s => (
                <button key={s} onClick={() => onSend(s)}
                  style={{ background: "var(--bg3)", border: "1px solid var(--border)", borderRadius: 12, padding: "11px 18px", fontSize: 14, color: "var(--text2)", textAlign: "left", transition: "all 0.2s", cursor: "pointer" }}
                  onMouseEnter={e => { (e.currentTarget.style.borderColor = roleMeta.color); (e.currentTarget.style.color = "var(--text)"); }}
                  onMouseLeave={e => { (e.currentTarget.style.borderColor = "var(--border)"); (e.currentTarget.style.color = "var(--text2)"); }}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div style={{ maxWidth: 760, margin: "0 auto", padding: "0 20px" }}>
            {messages.map((msg, i) => (
              <MessageBubble key={i} message={msg} roleMeta={roleMeta} isLast={i === messages.length - 1} isStreaming={isStreaming && i === messages.length - 1} />
            ))}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {/* Input */}
      <div style={{ padding: "16px 20px 20px", flexShrink: 0 }}>
        <div style={{ maxWidth: 760, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 10, background: "var(--bg3)", border: `1.5px solid ${isStreaming ? roleMeta.color + "60" : "var(--border2)"}`, borderRadius: 16, padding: "12px 12px 12px 18px", transition: "border-color 0.3s", boxShadow: "0 4px 20px rgba(0,0,0,0.25)" }}>
            <textarea ref={textareaRef} rows={1} value={input} onChange={e => setInput(e.target.value)} onKeyDown={onKeyDown}
              onInput={() => {
                if (!textareaRef.current) return;
                textareaRef.current.style.height = "auto";
                textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 180) + "px";
              }}
              placeholder={`Message ${roleMeta.name}...`} disabled={isStreaming}
              style={{ flex: 1, background: "transparent", border: "none", outline: "none", resize: "none", color: "var(--text)", fontSize: 15, lineHeight: 1.6, maxHeight: 180, overflowY: "auto", padding: 0 }} />
            <button onClick={submit} disabled={!input.trim() || isStreaming}
              style={{ width: 38, height: 38, borderRadius: 10, background: input.trim() && !isStreaming ? roleMeta.color : "var(--border)", color: "white", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transition: "all 0.2s", opacity: !input.trim() || isStreaming ? 0.4 : 1 }}>
              {isStreaming ? (
                <div style={{ display: "flex", gap: 3 }}>
                  {[0, 1, 2].map(i => <span key={i} style={{ width: 4, height: 4, borderRadius: "50%", background: "white", animation: `pulse 1.2s ease-in-out ${i * 0.2}s infinite` }} />)}
                </div>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
                </svg>
              )}
            </button>
          </div>
          <p style={{ textAlign: "center", fontSize: 11, color: "var(--text3)", marginTop: 8 }}>Enter to send · Shift+Enter for new line · Seth AI can make mistakes</p>
        </div>
      </div>
    </div>
  );
}
