import { useRef, useEffect, useState, useCallback, type KeyboardEvent } from "react";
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

export interface Attachment {
  type: "image" | "file";
  name: string;
  data: string;
  mimeType: string;
  size: number;
}

interface Props {
  messages: Message[];
  isStreaming: boolean;
  roleMeta: { name: string; title: string; color: string; icon: string };
  onSend: (text: string, attachments?: Attachment[]) => void;
  isEmpty: boolean;
  currentRole: string;
  onRoleClick: () => void;
}

export default function ChatArea({ messages, isStreaming, roleMeta, onSend, isEmpty, currentRole, onRoleClick }: Props) {
  const [input, setInput] = useState("");
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const starters = STARTERS[currentRole] || STARTERS.general;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const submit = () => {
    const text = input.trim();
    if ((!text && attachments.length === 0) || isStreaming) return;
    setInput("");
    setAttachments([]);
    if (textareaRef.current) textareaRef.current.style.height = "auto";
    onSend(text || (attachments.length > 0 ? "Please analyze the attached file(s)." : ""), attachments.length > 0 ? attachments : undefined);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(); }
  };

  const readFileAsBase64 = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve((reader.result as string).split(",")[1]);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  const handleImageSelect = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setMenuOpen(false);
    const newAttachments: Attachment[] = [];
    for (const file of files) {
      if (!file.type.startsWith("image/")) continue;
      if (file.size > 20 * 1024 * 1024) { alert(`${file.name} is too large (max 20MB)`); continue; }
      const data = await readFileAsBase64(file);
      newAttachments.push({ type: "image", name: file.name, data, mimeType: file.type, size: file.size });
    }
    setAttachments(prev => [...prev, ...newAttachments]);
    e.target.value = "";
  }, []);

  const handleFileSelect = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setMenuOpen(false);
    const newAttachments: Attachment[] = [];
    for (const file of files) {
      if (file.size > 20 * 1024 * 1024) { alert(`${file.name} is too large (max 20MB)`); continue; }
      const data = await readFileAsBase64(file);
      newAttachments.push({ type: "file", name: file.name, data, mimeType: file.type, size: file.size });
    }
    setAttachments(prev => [...prev, ...newAttachments]);
    e.target.value = "";
  }, []);

  const removeAttachment = (index: number) => setAttachments(prev => prev.filter((_, i) => i !== index));

  const formatSize = (bytes: number) => bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(0)} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

  const canSend = (input.trim() || attachments.length > 0) && !isStreaming;

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", minHeight: 0 }}>
      <input ref={imageInputRef} type="file" multiple accept="image/*" style={{ display: "none" }} onChange={handleImageSelect} />
      <input ref={fileInputRef} type="file" multiple accept=".pdf,.txt,.md,.csv,.json,.xml,.doc,.docx,.py,.js,.ts,.html,.css" style={{ display: "none" }} onChange={handleFileSelect} />

      <div style={{ flex: 1, overflowY: "auto", padding: "24px 0" }}>
        {isEmpty ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", padding: "40px 24px", textAlign: "center" }}>
            <button onClick={onRoleClick}
              style={{ width: 72, height: 72, borderRadius: 20, background: `${roleMeta.color}15`, border: `2px solid ${roleMeta.color}40`, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 18, cursor: "pointer", transition: "transform 0.2s, box-shadow 0.2s" }}
              onMouseEnter={e => { e.currentTarget.style.transform = "scale(1.06)"; e.currentTarget.style.boxShadow = `0 0 24px ${roleMeta.color}40`; }}
              onMouseLeave={e => { e.currentTarget.style.transform = "scale(1)"; e.currentTarget.style.boxShadow = "none"; }}>
              <RoleIcon icon={roleMeta.icon} color={roleMeta.color} size={30} />
            </button>
            <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 4 }}>{roleMeta.name}</h2>
            <p style={{ fontSize: 13, color: roleMeta.color, fontWeight: 600, letterSpacing: 0.5, textTransform: "uppercase", marginBottom: 10 }}>{roleMeta.title}</p>
            <p style={{ fontSize: 14, color: "var(--text3)", maxWidth: 360, lineHeight: 1.6, marginBottom: 32 }}>Ask me anything or upload images and files for analysis.</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, width: "100%", maxWidth: 480 }}>
              {starters.map(s => (
                <button key={s} onClick={() => onSend(s)}
                  style={{ background: "var(--bg3)", border: "1px solid var(--border)", borderRadius: 12, padding: "11px 18px", fontSize: 14, color: "var(--text2)", textAlign: "left", transition: "all 0.2s", cursor: "pointer" }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = roleMeta.color; e.currentTarget.style.color = "var(--text)"; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.color = "var(--text2)"; }}>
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
          <div style={{ background: "var(--bg3)", border: `1.5px solid ${isStreaming ? roleMeta.color + "60" : "var(--border2)"}`, borderRadius: 16, overflow: "hidden", transition: "border-color 0.3s", boxShadow: "0 4px 20px rgba(0,0,0,0.25)" }}>

            {/* Attachments preview */}
            {attachments.length > 0 && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, padding: "12px 14px 0" }}>
                {attachments.map((att, i) => (
                  <div key={i} style={{ position: "relative", borderRadius: 10, overflow: "hidden", background: "var(--bg4)", border: "1px solid var(--border2)" }}>
                    {att.type === "image" ? (
                      <div style={{ position: "relative", width: 80, height: 80 }}>
                        <img src={`data:${att.mimeType};base64,${att.data}`} alt={att.name}
                          style={{ width: 80, height: 80, objectFit: "cover", display: "block" }} />
                        <button onClick={() => removeAttachment(i)}
                          style={{ position: "absolute", top: 3, right: 3, width: 18, height: 18, borderRadius: "50%", background: "rgba(0,0,0,0.7)", color: "white", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11 }}>
                          ×
                        </button>
                      </div>
                    ) : (
                      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 10px", maxWidth: 200 }}>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: 12, fontWeight: 600, color: "var(--text)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{att.name}</div>
                          <div style={{ fontSize: 11, color: "var(--text3)" }}>{formatSize(att.size)}</div>
                        </div>
                        <button onClick={() => removeAttachment(i)}
                          style={{ color: "var(--text3)", background: "none", border: "none", cursor: "pointer", flexShrink: 0, lineHeight: 1 }}>
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Text + controls row */}
            <div style={{ display: "flex", alignItems: "flex-end", gap: 8, padding: "12px 12px 12px 8px" }}>
              {/* "+" menu */}
              <div ref={menuRef} style={{ position: "relative", flexShrink: 0 }}>
                <button onClick={() => setMenuOpen(o => !o)} disabled={isStreaming}
                  style={{ width: 34, height: 34, borderRadius: 10, background: menuOpen ? "var(--bg4)" : "transparent", border: `1.5px solid ${menuOpen ? "var(--primary)" : "var(--border2)"}`, color: menuOpen ? "var(--primary)" : "var(--text3)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", transition: "all 0.2s", flexShrink: 0 }}
                  onMouseEnter={e => { if (!menuOpen) { e.currentTarget.style.borderColor = "var(--primary)"; e.currentTarget.style.color = "var(--primary)"; } }}
                  onMouseLeave={e => { if (!menuOpen) { e.currentTarget.style.borderColor = "var(--border2)"; e.currentTarget.style.color = "var(--text3)"; } }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                </button>
                {menuOpen && (
                  <div style={{ position: "absolute", bottom: "calc(100% + 8px)", left: 0, background: "var(--bg2)", border: "1px solid var(--border2)", borderRadius: 12, padding: 6, minWidth: 180, zIndex: 50, boxShadow: "0 8px 32px rgba(0,0,0,0.4)" }}>
                    <button onClick={() => imageInputRef.current?.click()}
                      style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", borderRadius: 8, background: "transparent", color: "var(--text)", fontSize: 14, cursor: "pointer", transition: "background 0.15s" }}
                      onMouseEnter={e => (e.currentTarget.style.background = "var(--bg3)")}
                      onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
                      Add photos
                    </button>
                    <div style={{ height: 1, background: "var(--border)", margin: "4px 0" }} />
                    <button onClick={() => fileInputRef.current?.click()}
                      style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", borderRadius: 8, background: "transparent", color: "var(--text)", fontSize: 14, cursor: "pointer", transition: "background 0.15s" }}
                      onMouseEnter={e => (e.currentTarget.style.background = "var(--bg3)")}
                      onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                      Add files
                    </button>
                  </div>
                )}
              </div>

              <textarea ref={textareaRef} rows={1} value={input} onChange={e => setInput(e.target.value)} onKeyDown={onKeyDown}
                onInput={() => {
                  if (!textareaRef.current) return;
                  textareaRef.current.style.height = "auto";
                  textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 180) + "px";
                }}
                placeholder={attachments.length > 0 ? "Add a message about your file(s)..." : `Message ${roleMeta.name}...`}
                disabled={isStreaming}
                style={{ flex: 1, background: "transparent", border: "none", outline: "none", resize: "none", color: "var(--text)", fontSize: 15, lineHeight: 1.6, maxHeight: 180, overflowY: "auto", padding: "2px 0" }} />

              <button onClick={submit} disabled={!canSend}
                style={{ width: 38, height: 38, borderRadius: 10, background: canSend ? roleMeta.color : "var(--border)", color: "white", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transition: "all 0.2s", opacity: !canSend ? 0.4 : 1, cursor: canSend ? "pointer" : "default" }}>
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
          </div>
          <p style={{ textAlign: "center", fontSize: 11, color: "var(--text3)", marginTop: 8 }}>Enter to send · Shift+Enter for new line · Supports images & files</p>
        </div>
      </div>
    </div>
  );
}
