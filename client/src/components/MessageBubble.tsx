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
        <div style={{ maxWidth: "75%", background: "var(--primary)", color: "white", borderRadius: "18px 18px 4px 18px", padding: "12px 18px", fontSize: 15, lineHeight: 1.6 }}>
          {message.content}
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
