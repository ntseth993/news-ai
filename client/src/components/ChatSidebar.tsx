import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { Conversation } from "@/lib/roles";
import { ROLE_META } from "@/lib/roles";
import { RoleIcon } from "@/components/RoleIcon";
import type { AuthUser } from "@/hooks/useAuth";

interface Props {
  open: boolean;
  conversations: Conversation[];
  currentId: number | null;
  user: AuthUser | null;
  onNew: () => void;
  onSelect: (c: Conversation) => void;
  onDelete: (id: number) => void;
  onToggle: () => void;
  onLogout: () => void;
  onUpgrade: () => void;
}

export default function ChatSidebar({ open, conversations, currentId, user, onNew, onSelect, onDelete, onToggle, onLogout, onUpgrade }: Props) {
  const [hovered, setHovered] = useState<number | null>(null);
  const navigate = useNavigate();

  if (!open) return null;

  return (
    <div style={{ width: 260, flexShrink: 0, display: "flex", flexDirection: "column", background: "var(--bg2)", borderRight: "1px solid var(--border)", height: "100%" }}>
      {/* Header */}
      <div style={{ padding: "16px 14px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Link to="/" style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 800, fontSize: 17, letterSpacing: "-0.3px" }}>
          <div style={{ width: 28, height: 28, borderRadius: 8, background: "linear-gradient(135deg, #7c5cfc, #22d3ee)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3z"/></svg>
          </div>
          <span className="gradient-text">Seth AI</span>
        </Link>
        <button onClick={onToggle} style={{ color: "var(--text3)", padding: 6, borderRadius: 6, transition: "background 0.2s" }}
          onMouseEnter={e => (e.currentTarget.style.background = "var(--bg3)")}
          onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
        </button>
      </div>

      {/* New Chat */}
      <div style={{ padding: "12px 10px 8px" }}>
        <button onClick={onNew}
          style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 10, background: "var(--primary)", color: "white", fontWeight: 600, fontSize: 14, transition: "opacity 0.2s", cursor: "pointer", border: "none" }}
          onMouseEnter={e => (e.currentTarget.style.opacity = "0.85")}
          onMouseLeave={e => (e.currentTarget.style.opacity = "1")}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          New Chat
        </button>
      </div>

      {/* Conversations or Guest prompt */}
      <div style={{ flex: 1, overflowY: "auto", padding: "4px 10px" }}>
        {!user ? (
          <div style={{ textAlign: "center", padding: "32px 16px" }}>
            <div style={{ width: 44, height: 44, borderRadius: "50%", background: "linear-gradient(135deg, rgba(124,92,252,0.2), rgba(34,211,238,0.1))", border: "1px solid rgba(124,92,252,0.3)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 12px" }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#7c5cfc" strokeWidth="2"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>
            </div>
            <p style={{ fontSize: 13, color: "var(--text2)", marginBottom: 4, fontWeight: 500 }}>Chat history</p>
            <p style={{ fontSize: 12, color: "var(--text3)", marginBottom: 16, lineHeight: 1.5 }}>Sign in to save your conversations and access them anytime.</p>
            <Link to="/auth"
              style={{ display: "block", padding: "9px 0", borderRadius: 9, background: "var(--primary)", color: "white", fontWeight: 600, fontSize: 13, textDecoration: "none", textAlign: "center" }}>
              Sign in
            </Link>
            <Link to="/auth?tab=register"
              style={{ display: "block", marginTop: 8, padding: "9px 0", borderRadius: 9, background: "transparent", border: "1px solid var(--border2)", color: "var(--text2)", fontWeight: 500, fontSize: 13, textDecoration: "none", textAlign: "center" }}>
              Create account
            </Link>
          </div>
        ) : conversations.length === 0 ? (
          <div style={{ textAlign: "center", color: "var(--text3)", fontSize: 13, padding: "40px 16px" }}>No conversations yet.<br />Start your first chat!</div>
        ) : (
          <>
            <div style={{ fontSize: 11, fontWeight: 600, color: "var(--text3)", letterSpacing: 1, textTransform: "uppercase", padding: "8px 6px 4px" }}>Recent</div>
            {conversations.map(conv => {
              const meta = ROLE_META[conv.role] || ROLE_META.general;
              const isActive = conv.id === currentId;
              return (
                <div key={conv.id} style={{ position: "relative" }}
                  onMouseEnter={() => setHovered(conv.id)}
                  onMouseLeave={() => setHovered(null)}>
                  <button onClick={() => onSelect(conv)}
                    style={{ width: "100%", display: "flex", alignItems: "center", gap: 9, padding: "8px 10px", borderRadius: 9, textAlign: "left", background: isActive ? "var(--bg4)" : "transparent", border: isActive ? "1px solid var(--border2)" : "1px solid transparent", transition: "all 0.15s", cursor: "pointer" }}
                    onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = "var(--bg3)"; }}
                    onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = "transparent"; }}>
                    <RoleIcon icon={meta.icon} color={meta.color} size={13} />
                    <span style={{ fontSize: 13, color: isActive ? "var(--text)" : "var(--text2)", fontWeight: isActive ? 600 : 400, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flex: 1 }}>
                      {conv.title}
                    </span>
                  </button>
                  {hovered === conv.id && (
                    <button onClick={() => onDelete(conv.id)}
                      style={{ position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)", background: "var(--bg4)", border: "1px solid var(--border2)", borderRadius: 6, padding: "4px 6px", color: "var(--text3)", transition: "all 0.2s", cursor: "pointer" }}
                      onMouseEnter={e => { e.currentTarget.style.color = "#ef4444"; e.currentTarget.style.borderColor = "rgba(239,68,68,0.4)"; }}
                      onMouseLeave={e => { e.currentTarget.style.color = "var(--text3)"; e.currentTarget.style.borderColor = "var(--border2)"; }}>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/></svg>
                    </button>
                  )}
                </div>
              );
            })}
          </>
        )}
      </div>

      {/* Footer */}
      <div style={{ padding: "12px 10px", borderTop: "1px solid var(--border)" }}>
        {user ? (
          <>
            {user.plan === "free" ? (
              <button onClick={onUpgrade}
                style={{ width: "100%", display: "flex", alignItems: "center", gap: 8, padding: "9px 12px", borderRadius: 9, marginBottom: 6, background: "linear-gradient(135deg, rgba(124,92,252,0.15), rgba(34,211,238,0.1))", border: "1px solid rgba(124,92,252,0.35)", cursor: "pointer", transition: "all 0.2s" }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = "#7c5cfc"; e.currentTarget.style.background = "linear-gradient(135deg, rgba(124,92,252,0.25), rgba(34,211,238,0.15))"; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(124,92,252,0.35)"; e.currentTarget.style.background = "linear-gradient(135deg, rgba(124,92,252,0.15), rgba(34,211,238,0.1))"; }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#7c5cfc" strokeWidth="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text)", flex: 1, textAlign: "left" }}>Upgrade Plan</span>
                <span style={{ fontSize: 10, background: "var(--primary)", color: "white", padding: "2px 6px", borderRadius: 4, fontWeight: 700 }}>FREE</span>
              </button>
            ) : (
              <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 10px", marginBottom: 4 }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                <span style={{ fontSize: 13, fontWeight: 600, color: "#10b981" }}>{user.plan?.toUpperCase()} Plan</span>
              </div>
            )}
            {user.isAdmin && (
              <button onClick={() => navigate("/admin")}
                style={{ width: "100%", display: "flex", alignItems: "center", gap: 8, padding: "9px 12px", borderRadius: 9, marginBottom: 6, background: "linear-gradient(135deg, rgba(245,158,11,0.15), rgba(239,68,68,0.08))", border: "1px solid rgba(245,158,11,0.35)", cursor: "pointer", transition: "all 0.2s" }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = "#f59e0b"; e.currentTarget.style.background = "linear-gradient(135deg, rgba(245,158,11,0.25), rgba(239,68,68,0.15))"; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(245,158,11,0.35)"; e.currentTarget.style.background = "linear-gradient(135deg, rgba(245,158,11,0.15), rgba(239,68,68,0.08))"; }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>
                <span style={{ fontSize: 13, fontWeight: 600, color: "#f59e0b", flex: 1, textAlign: "left" }}>Admin Panel</span>
                <span style={{ fontSize: 10, background: "#f59e0b", color: "black", padding: "2px 6px", borderRadius: 4, fontWeight: 700 }}>ADMIN</span>
              </button>
            )}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 10px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ width: 28, height: 28, borderRadius: "50%", background: "linear-gradient(135deg,#7c5cfc,#22d3ee)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, color: "white" }}>
                  {user.username?.[0]?.toUpperCase()}
                </div>
                <span style={{ fontSize: 13, fontWeight: 500, color: "var(--text2)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 100 }}>{user.username}</span>
              </div>
              <button onClick={onLogout} title="Log out"
                style={{ color: "var(--text3)", padding: 6, borderRadius: 6, transition: "color 0.2s", background: "none", border: "none", cursor: "pointer" }}
                onMouseEnter={e => (e.currentTarget.style.color = "#ef4444")}
                onMouseLeave={e => (e.currentTarget.style.color = "var(--text3)")}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
              </button>
            </div>
          </>
        ) : (
          <div style={{ padding: "4px 6px", fontSize: 12, color: "var(--text3)", textAlign: "center" }}>
            Chatting as guest · <Link to="/auth" style={{ color: "var(--primary)", textDecoration: "none", fontWeight: 600 }}>Sign in</Link>
          </div>
        )}
      </div>
    </div>
  );
}
