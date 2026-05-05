import { useRef, useEffect, useState, type KeyboardEvent } from "react";
import type { Message } from "@/pages/ChatPage";
import MessageBubble from "./MessageBubble";

const STARTERS: Record<string, string[]> = {
  general: ["What can you help me with?", "Explain how a TV studio works", "How do I get started in broadcasting?"],
  director: ["How do you call shots during a live show?", "What happens when there's a technical failure?", "Walk me through a typical broadcast day"],
  camera_operator: ["What camera should I use for studio interviews?", "How do you get smooth camera movement?", "Explain depth of field for live TV"],
  news_anchor: ["How do you stay calm during breaking news?", "Tips for reading a teleprompter naturally?", "How do you interview a difficult guest?"],
  producer: ["How do you build a show rundown?", "What's the hardest part of live production?", "How do you manage on-air talent?"],
  script_writer: ["Write me a 30-second weather intro", "Difference between print and broadcast writing?", "How do you structure a tease?"],
  sound_engineer: ["Fix a buzzing lavalier mic live", "Best mic setup for a studio interview?", "Pre-show audio check routine?"],
};

interface Props {
  messages: Message[];
  isStreaming: boolean;
  roleMeta: { name: string; emoji: string; color: string };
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
      {/* Messages */}
      <div style={{ flex: 1, overflowY: "auto", padding: "24px 0" }}>
        {isEmpty ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", padding: "40px 24px", textAlign: "center" }}>
            <button onClick={onRoleClick}
              style={{ width: 80, height: 80, borderRadius: 20, background: `${roleMeta.color}18`, border: `2px solid ${roleMeta.color}50`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40, marginBottom: 20, cursor: "pointer", transition: "transform 0.2s" }}
              onMouseEnter={e => (e.currentTarget.style.transform = "scale(1.05)")}
              onMouseLeave={e => (e.currentTarget.style.transform = "scale(1)")}>
              {roleMeta.emoji}
            </button>
            <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 4, letterSpacing: "-0.3px" }}>{roleMeta.name}</h2>
            <p style={{ fontSize: 13, color: roleMeta.color, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", marginBottom: 12 }}>
              {currentRole === "general" ? "General AI Assistant" : "TV Studio Professional"}
            </p>
            <p style={{ fontSize: 15, color: "var(--text2)", maxWidth: 400, lineHeight: 1.6, marginBottom: 36 }}>
              Ask me anything. I'm ready to help.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, width: "100%", maxWidth: 480 }}>
              {starters.map(s => (
                <button key={s} onClick={() => onSend(s)}
                  style={{ background: "var(--bg3)", border: "1px solid var(--border)", borderRadius: 12, padding: "12px 18px", fontSize: 14, color: "var(--text2)", textAlign: "left", transition: "all 0.2s", cursor: "pointer" }}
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
          <div style={{ display: "flex", alignItems: "flex-end", gap: 10, background: "var(--bg3)", border: `1px solid ${isStreaming ? roleMeta.color + "60" : "var(--border2)"}`, borderRadius: 16, padding: "12px 12px 12px 18px", transition: "border-color 0.3s", boxShadow: "0 4px 20px rgba(0,0,0,0.3)" }}>
            <textarea ref={textareaRef} rows={1} value={input} onChange={e => setInput(e.target.value)} onKeyDown={onKeyDown}
              onInput={() => {
                if (!textareaRef.current) return;
                textareaRef.current.style.height = "auto";
                textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 180) + "px";
              }}
              placeholder={`Message ${roleMeta.name}...`} disabled={isStreaming}
              style={{ flex: 1, background: "transparent", border: "none", outline: "none", resize: "none", color: "var(--text)", fontSize: 15, lineHeight: 1.6, maxHeight: 180, overflowY: "auto", padding: 0 }} />
            <button onClick={submit} disabled={!input.trim() || isStreaming}
              style={{ width: 40, height: 40, borderRadius: 10, background: input.trim() && !isStreaming ? roleMeta.color : "var(--border)", color: "white", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transition: "all 0.2s", opacity: !input.trim() || isStreaming ? 0.4 : 1 }}>
              {isStreaming ? (
                <div style={{ display: "flex", gap: 3 }}>
                  {[0, 1, 2].map(i => <span key={i} style={{ width: 4, height: 4, borderRadius: "50%", background: "white", animation: `pulse 1.2s ease-in-out ${i * 0.2}s infinite` }} />)}
                </div>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
                </svg>
              )}
            </button>
          </div>
          <p style={{ textAlign: "center", fontSize: 11, color: "var(--text3)", marginTop: 8 }}>Enter to send · Shift+Enter for new line · StudioAI can make mistakes</p>
        </div>
      </div>
    </div>
  );
}
