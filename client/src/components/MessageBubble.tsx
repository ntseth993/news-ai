import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import oneDark from "react-syntax-highlighter/dist/esm/styles/prism/one-dark";
import type { Message } from "@/lib/roles";
import { RoleIcon } from "@/components/RoleIcon";

interface Props {
  message: Message;
  roleMeta: { name: string; title: string; color: string; icon: string };
  isLast: boolean;
  isStreaming: boolean;
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };
  return (
    <button onClick={copy} style={{ position: "absolute", top: 10, right: 10, padding: "4px 10px", borderRadius: 6, background: copied ? "#10b981" : "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.15)", color: copied ? "white" : "rgba(255,255,255,0.7)", fontSize: 11, fontWeight: 600, cursor: "pointer", transition: "all 0.2s" }}>
      {copied ? "✓ Copied" : "Copy"}
    </button>
  );
}

const markdownComponents: any = {
  // Clickable links opening in new tab
  a: ({ href, children }: any) => (
    <a href={href} target="_blank" rel="noopener noreferrer"
      style={{ color: "var(--accent)", textDecoration: "underline", textUnderlineOffset: 3, wordBreak: "break-word" }}>
      {children}
    </a>
  ),

  // Inline images from URLs
  img: ({ src, alt }: any) => (
    <span style={{ display: "block", margin: "12px 0" }}>
      <img src={src} alt={alt || "image"}
        style={{ maxWidth: "100%", maxHeight: 400, borderRadius: 12, border: "1px solid var(--border2)", objectFit: "contain", background: "var(--bg3)" }}
        onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }}
      />
      {alt && <span style={{ display: "block", fontSize: 12, color: "var(--text3)", marginTop: 4, fontStyle: "italic" }}>{alt}</span>}
    </span>
  ),

  // Syntax-highlighted code blocks with copy button
  code: ({ node, inline, className, children, ...props }: any) => {
    const match = /language-(\w+)/.exec(className || "");
    const codeText = String(children).replace(/\n$/, "");
    if (!inline && match) {
      return (
        <div style={{ position: "relative", margin: "14px 0" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: "#1a1a2e", borderRadius: "10px 10px 0 0", padding: "7px 14px", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: "rgba(255,255,255,0.4)", textTransform: "uppercase", letterSpacing: 0.8 }}>{match[1]}</span>
            <CopyButton text={codeText} />
          </div>
          <SyntaxHighlighter
            style={oneDark}
            language={match[1]}
            PreTag="div"
            customStyle={{ margin: 0, borderRadius: "0 0 10px 10px", fontSize: 13, lineHeight: 1.6, background: "#1a1a2e", border: "1px solid rgba(255,255,255,0.08)", borderTop: "none" }}
            {...props}>
            {codeText}
          </SyntaxHighlighter>
        </div>
      );
    }
    // Inline code
    if (!inline && !match) {
      return (
        <div style={{ position: "relative", margin: "14px 0" }}>
          <div style={{ background: "#1a1a2e", borderRadius: 10, padding: "14px 16px", border: "1px solid rgba(255,255,255,0.08)", overflowX: "auto" }}>
            <CopyButton text={codeText} />
            <pre style={{ margin: 0, fontFamily: "'JetBrains Mono', monospace", fontSize: 13, lineHeight: 1.6, color: "#e2e8f0", paddingRight: 70 }}>{codeText}</pre>
          </div>
        </div>
      );
    }
    return (
      <code style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "0.85em", background: "rgba(124,92,252,0.15)", border: "1px solid rgba(124,92,252,0.25)", padding: "2px 6px", borderRadius: 4, color: "#a78bfa" }} {...props}>
        {children}
      </code>
    );
  },

  // Clean pre wrapper (SyntaxHighlighter handles its own pre)
  pre: ({ children }: any) => <>{children}</>,

  // Blockquote
  blockquote: ({ children }: any) => (
    <blockquote style={{ borderLeft: "3px solid var(--primary)", paddingLeft: 16, color: "var(--text2)", margin: "12px 0", fontStyle: "italic" }}>
      {children}
    </blockquote>
  ),

  // Tables
  table: ({ children }: any) => (
    <div style={{ overflowX: "auto", margin: "14px 0" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>{children}</table>
    </div>
  ),
  th: ({ children }: any) => (
    <th style={{ textAlign: "left", padding: "8px 14px", background: "var(--bg4)", borderBottom: "2px solid var(--border2)", fontWeight: 700, color: "var(--text)", whiteSpace: "nowrap" }}>{children}</th>
  ),
  td: ({ children }: any) => (
    <td style={{ padding: "8px 14px", borderBottom: "1px solid var(--border)", color: "var(--text2)" }}>{children}</td>
  ),

  // Headings
  h1: ({ children }: any) => <h1 style={{ fontSize: "1.35em", fontWeight: 800, color: "var(--text)", margin: "20px 0 8px", lineHeight: 1.3 }}>{children}</h1>,
  h2: ({ children }: any) => <h2 style={{ fontSize: "1.15em", fontWeight: 700, color: "var(--text)", margin: "16px 0 8px", lineHeight: 1.3 }}>{children}</h2>,
  h3: ({ children }: any) => <h3 style={{ fontSize: "1.05em", fontWeight: 700, color: "var(--text)", margin: "14px 0 6px", lineHeight: 1.3 }}>{children}</h3>,

  // Lists
  ul: ({ children }: any) => <ul style={{ paddingLeft: 22, marginBottom: 12, color: "var(--text)" }}>{children}</ul>,
  ol: ({ children }: any) => <ol style={{ paddingLeft: 22, marginBottom: 12, color: "var(--text)" }}>{children}</ol>,
  li: ({ children }: any) => <li style={{ marginBottom: 5, lineHeight: 1.7 }}>{children}</li>,

  // Paragraphs
  p: ({ children }: any) => <p style={{ marginBottom: 12, lineHeight: 1.75, color: "var(--text)" }}>{children}</p>,

  // Horizontal rule
  hr: () => <hr style={{ border: "none", borderTop: "1px solid var(--border)", margin: "16px 0" }} />,

  // Strong / em
  strong: ({ children }: any) => <strong style={{ fontWeight: 700, color: "var(--text)" }}>{children}</strong>,
  em: ({ children }: any) => <em style={{ fontStyle: "italic", color: "var(--text2)" }}>{children}</em>,
};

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
        <div style={{ fontSize: 15 }}>
          {message.content ? (
            <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
              {message.content}
            </ReactMarkdown>
          ) : (
            <span style={{ color: "var(--text3)" }}>...</span>
          )}
          {showCursor && <span className="typing-cursor" />}
        </div>
      </div>
    </div>
  );
}
