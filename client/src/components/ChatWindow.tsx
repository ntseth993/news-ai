import { useState, useRef, useEffect, KeyboardEvent } from "react";
import type { Message, Role } from "../types";
import MessageBubble from "./MessageBubble";

interface Props {
  role: Role;
  messages: Message[];
  isStreaming: boolean;
  onSend: (text: string) => void;
  onBack: () => void;
}

export default function ChatWindow({
  role,
  messages,
  isStreaming,
  onSend,
  onBack,
}: Props) {
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = () => {
    const text = input.trim();
    if (!text || isStreaming) return;
    setInput("");
    onSend(text);
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInput = () => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = Math.min(ta.scrollHeight, 160) + "px";
  };

  const isEmpty = messages.length === 0;

  return (
    <div className="chat-window">
      {/* Header */}
      <header className="chat-header" style={{ borderBottomColor: `${role.color}30` }}>
        <button className="back-btn" onClick={onBack}>
          ← Back
        </button>
        <div className="chat-header-identity">
          <div
            className="header-avatar"
            style={{ background: `${role.color}20`, border: `1.5px solid ${role.color}60` }}
          >
            <span style={{ fontSize: 22 }}>{role.emoji}</span>
          </div>
          <div>
            <p className="header-role-title" style={{ color: role.color }}>
              {role.title}
            </p>
            <p className="header-name">{role.name}</p>
          </div>
        </div>
        <div className="header-status">
          <span className="on-air-dot" />
          <span className="header-status-text">Live</span>
        </div>
      </header>

      {/* Messages */}
      <div className="chat-messages">
        {isEmpty ? (
          <div className="empty-state fade-in">
            <div
              className="empty-avatar"
              style={{ background: `${role.color}15`, border: `2px solid ${role.color}40` }}
            >
              <span style={{ fontSize: 48 }}>{role.emoji}</span>
            </div>
            <h2 className="empty-name">{role.name}</h2>
            <p className="empty-title" style={{ color: role.color }}>
              {role.title}
            </p>
            <p className="empty-description">{role.description}</p>
            <div className="empty-suggestions">
              {getSuggestions(role.key).map((s) => (
                <button
                  key={s}
                  className="suggestion-chip"
                  style={{ borderColor: `${role.color}40`, color: role.color }}
                  onClick={() => onSend(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg, i) => (
            <MessageBubble
              key={i}
              message={msg}
              role={role}
              isLast={i === messages.length - 1}
              isStreaming={isStreaming && i === messages.length - 1}
            />
          ))
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="chat-input-area">
        <div
          className="input-wrapper"
          style={{ borderColor: isStreaming ? `${role.color}50` : undefined }}
        >
          <textarea
            ref={textareaRef}
            className="chat-textarea"
            placeholder={`Ask ${role.name} anything...`}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onInput={handleInput}
            onKeyDown={handleKeyDown}
            rows={1}
            disabled={isStreaming}
          />
          <button
            className="send-btn"
            onClick={handleSend}
            disabled={!input.trim() || isStreaming}
            style={{
              background: input.trim() && !isStreaming ? role.color : undefined,
            }}
          >
            {isStreaming ? (
              <span className="sending-dots">
                <span />
                <span />
                <span />
              </span>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            )}
          </button>
        </div>
        <p className="input-hint">
          Press Enter to send · Shift+Enter for new line
        </p>
      </div>

      <style>{`
        .chat-window {
          display: flex;
          flex-direction: column;
          height: 100vh;
          max-width: 860px;
          margin: 0 auto;
        }

        .chat-header {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 16px 24px;
          border-bottom: 1px solid var(--border);
          background: var(--bg-secondary);
          flex-shrink: 0;
        }

        .back-btn {
          font-size: 13px;
          font-weight: 500;
          color: var(--text-secondary);
          padding: 6px 12px;
          border-radius: 8px;
          transition: all 0.2s;
          white-space: nowrap;
        }

        .back-btn:hover {
          background: var(--bg-card);
          color: var(--text-primary);
        }

        .chat-header-identity {
          display: flex;
          align-items: center;
          gap: 12px;
          flex: 1;
        }

        .header-avatar {
          width: 44px;
          height: 44px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .header-role-title {
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 1px;
          text-transform: uppercase;
          margin-bottom: 2px;
        }

        .header-name {
          font-size: 16px;
          font-weight: 700;
          color: var(--text-primary);
        }

        .header-status {
          display: flex;
          align-items: center;
          gap: 6px;
          flex-shrink: 0;
        }

        .header-status-text {
          font-size: 12px;
          font-weight: 600;
          color: #e63946;
          letter-spacing: 0.5px;
        }

        .chat-messages {
          flex: 1;
          overflow-y: auto;
          padding: 32px 24px;
          display: flex;
          flex-direction: column;
          gap: 0;
        }

        .empty-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          padding: 40px 20px;
          max-width: 480px;
          margin: auto;
        }

        .empty-avatar {
          width: 96px;
          height: 96px;
          border-radius: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 20px;
        }

        .empty-name {
          font-size: 28px;
          font-weight: 700;
          color: var(--text-primary);
          margin-bottom: 4px;
        }

        .empty-title {
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 1.5px;
          text-transform: uppercase;
          margin-bottom: 12px;
        }

        .empty-description {
          font-size: 15px;
          color: var(--text-secondary);
          line-height: 1.6;
          margin-bottom: 28px;
        }

        .empty-suggestions {
          display: flex;
          flex-direction: column;
          gap: 8px;
          width: 100%;
        }

        .suggestion-chip {
          background: transparent;
          border: 1px solid;
          border-radius: 10px;
          padding: 10px 16px;
          font-size: 13px;
          font-weight: 500;
          text-align: left;
          transition: all 0.2s;
          line-height: 1.4;
        }

        .suggestion-chip:hover {
          background: rgba(255,255,255,0.05);
        }

        .chat-input-area {
          padding: 16px 24px 24px;
          flex-shrink: 0;
          background: var(--bg-secondary);
          border-top: 1px solid var(--border);
        }

        .input-wrapper {
          display: flex;
          align-items: flex-end;
          gap: 10px;
          background: var(--bg-card);
          border: 1px solid var(--border-bright);
          border-radius: 14px;
          padding: 12px 12px 12px 16px;
          transition: border-color 0.2s;
        }

        .input-wrapper:focus-within {
          border-color: var(--border-bright);
        }

        .chat-textarea {
          flex: 1;
          background: transparent;
          border: none;
          outline: none;
          resize: none;
          color: var(--text-primary);
          font-size: 15px;
          line-height: 1.5;
          max-height: 160px;
          overflow-y: auto;
        }

        .chat-textarea::placeholder {
          color: var(--text-muted);
        }

        .chat-textarea:disabled {
          opacity: 0.6;
        }

        .send-btn {
          width: 38px;
          height: 38px;
          border-radius: 10px;
          background: var(--border-bright);
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          transition: all 0.2s;
          opacity: 1;
        }

        .send-btn:disabled {
          opacity: 0.35;
          background: var(--border) !important;
        }

        .send-btn:not(:disabled):hover {
          opacity: 0.85;
          transform: scale(1.05);
        }

        .sending-dots {
          display: flex;
          gap: 3px;
        }

        .sending-dots span {
          width: 4px;
          height: 4px;
          border-radius: 50%;
          background: white;
          animation: pulse 1.2s ease-in-out infinite;
        }

        .sending-dots span:nth-child(2) { animation-delay: 0.2s; }
        .sending-dots span:nth-child(3) { animation-delay: 0.4s; }

        .input-hint {
          font-size: 11px;
          color: var(--text-muted);
          text-align: center;
          margin-top: 10px;
        }
      `}</style>
    </div>
  );
}

function getSuggestions(roleKey: string): string[] {
  const map: Record<string, string[]> = {
    director: [
      "What does a typical live news broadcast look like from the control room?",
      "How do you handle a technical failure during a live show?",
      "Walk me through how you call camera shots.",
    ],
    camera_operator: [
      "What's the difference between a pedestal camera and a handheld?",
      "How do you get a smooth zoom during a live interview?",
      "What settings do you use for a well-lit studio shot?",
    ],
    news_anchor: [
      "How do you stay calm when breaking news hits mid-broadcast?",
      "What's the best way to interview a difficult guest?",
      "Can you show me how to write a strong on-air intro?",
    ],
    producer: [
      "How do you build a show rundown from scratch?",
      "What happens when a segment goes over time on live TV?",
      "How do you manage talent who won't follow the script?",
    ],
    script_writer: [
      "Write me a 30-second news intro for a weather story.",
      "What's the difference between writing for print and for broadcast?",
      "How do you write a toss line between anchors?",
    ],
    sound_engineer: [
      "How do you fix a buzzing lavalier mic during a live show?",
      "What's the best mic setup for a two-person studio interview?",
      "Walk me through your pre-show audio check routine.",
    ],
  };
  return map[roleKey] || [];
}
