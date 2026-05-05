import type { Message, Role } from "../types";

interface Props {
  message: Message;
  role: Role;
  isLast: boolean;
  isStreaming: boolean;
}

export default function MessageBubble({ message, role, isLast, isStreaming }: Props) {
  const isUser = message.role === "user";
  const showCursor = !isUser && isLast && isStreaming;

  return (
    <div
      style={{
        display: "flex",
        gap: 12,
        marginBottom: 20,
        flexDirection: isUser ? "row-reverse" : "row",
        animation: "fadeIn 0.25s ease both",
      }}
    >
      {!isUser && (
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            marginTop: 4,
            background: `${role.color}15`,
            border: `1.5px solid ${role.color}40`,
          }}
        >
          <span style={{ fontSize: 16 }}>{role.emoji}</span>
        </div>
      )}

      <div
        style={{
          maxWidth: "min(72%, 600px)",
          display: "flex",
          flexDirection: "column",
          gap: 4,
          alignItems: isUser ? "flex-end" : "flex-start",
        }}
      >
        {!isUser && (
          <p
            style={{
              fontSize: 11,
              fontWeight: 600,
              letterSpacing: "0.5px",
              textTransform: "uppercase",
              color: role.color,
              marginBottom: 2,
              paddingLeft: 2,
            }}
          >
            {role.name}
          </p>
        )}
        <div
          style={{
            fontSize: 15,
            lineHeight: 1.7,
            color: "#f0f0ff",
            whiteSpace: "pre-wrap",
            wordBreak: "break-word",
            padding: "12px 16px",
            borderRadius: 14,
            background: isUser ? "#1e1e2e" : "#16161f",
            border: "1px solid #2a2a3a",
          }}
        >
          {message.content || (showCursor ? "" : "...")}
          {showCursor && <span className="typing-cursor" />}
        </div>
      </div>
    </div>
  );
}
