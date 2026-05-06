import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { Message } from "@/pages/ChatPage";
import { RoleIcon } from "@/pages/ChatPage";

interface Props {
  message: Message;
  roleMeta: { name: string; title: string; color: string; icon: string };
  isLast: boolean;
  isStreaming: boolean;
}

export default function MessageBubble({ message, roleMeta, isLast, isStreaming }: Props) {
  const isUser = message.role === "user";
  const showCursor = !isUser && isLast && isStreaming;

  if (isUser) {
    return (
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 20, animation: "fadeUp 0.25s ease both" }}>
        <div style={{ maxWidth: "75%", display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 8 }}>
          {/* Image attachments */}
          {message.attachments && message.attachments.filter(a => a.type === "image").length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, justifyContent: "flex-end" }}>
              {message.attachments.filter(a => a.type === "image").map((att, i) => (
                <img key={i} src={`data:${att.mimeType};base64,${att.data}`} alt={att.name}
                  style={{ maxWidth: 220, maxHeight: 220, borderRadius: 14, objectFit: "cover", border: "1px solid rgba(255,255,255,0.1)" }} />
              ))}
            </div>
          )}
          {/* File attachments */}
          {message.attachments && message.attachments.filter(a => a.type === "file").length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 4, alignItems: "flex-end" }}>
              {message.attachments.filter(a => a.type === "file").map((att, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, background: "rgba(124,92,252,0.2)", border: "1px solid rgba(124,92,252,0.3)", borderRadius: 10, padding: "7px 12px" }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#7c5cfc" strokeWidth="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                  <span style={{ fontSize: 13, fontWeight: 500, color: "white" }}>{att.name}</span>
                  <span style={{ fontSize: 11, color: "rgba(255,255,255,0.5)" }}>{att.size < 1024 * 1024 ? `${(att.size / 1024).toFixed(0)} KB` : `${(att.size / (1024 * 1024)).toFixed(1)} MB`}</span>
                </div>
              ))}
            </div>
          )}
          {/* Text content */}
          {message.content && (
            <div style={{ background: "var(--primary)", color: "white", borderRadius: "18px 18px 4px 18px", padding: "12px 18px", fontSize: 15, lineHeight: 1.6 }}>
              {message.content}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", gap: 14, marginBottom: 24, animation: "fadeUp 0.25s ease both" }}>
      <div style={{ width: 34, height: 34, borderRadius: 10, background: `${roleMeta.color}15`, border: `1.5px solid ${roleMeta.color}40`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 2 }}>
        <RoleIcon icon={roleMeta.icon} color={roleMeta.color} size={16} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: roleMeta.color, letterSpacing: 0.5, textTransform: "uppercase", marginBottom: 6 }}>
          {roleMeta.name}
        </div>
        <div className="prose" style={{ fontSize: 15 }}>
          {message.content ? (
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.content}</ReactMarkdown>
          ) : (
            <span style={{ color: "var(--text3)" }}>...</span>
          )}
          {showCursor && <span className="typing-cursor" />}
        </div>
      </div>
    </div>
  );
}
