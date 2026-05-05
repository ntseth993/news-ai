import { useState, useRef, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import ChatSidebar from "@/components/ChatSidebar";
import ChatArea from "@/components/ChatArea";
import RolePickerModal from "@/components/RolePickerModal";

export interface Message { role: "user" | "assistant"; content: string; id?: number; }
export interface Conversation { id: number; title: string; role: string; updatedAt: string; }

const ROLE_META: Record<string, { name: string; emoji: string; color: string }> = {
  general: { name: "StudioAI", emoji: "🤖", color: "#7c5cfc" },
  director: { name: "Alex Chen", emoji: "🎬", color: "#e63946" },
  camera_operator: { name: "Jamie Rivera", emoji: "📷", color: "#4cc9f0" },
  news_anchor: { name: "Morgan Taylor", emoji: "🎙️", color: "#f4a261" },
  producer: { name: "Sam Williams", emoji: "📋", color: "#06d6a0" },
  script_writer: { name: "Casey O'Brien", emoji: "✍️", color: "#7b5ea7" },
  sound_engineer: { name: "Drew Patel", emoji: "🎚️", color: "#fb8500" },
};

export { ROLE_META };

export default function ChatPage() {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const { user, logoutMutation } = useAuth();
  const qc = useQueryClient();

  const [messages, setMessages] = useState<Message[]>([]);
  const [currentConvId, setCurrentConvId] = useState<number | null>(id ? parseInt(id) : null);
  const [currentRole, setCurrentRole] = useState("general");
  const [isStreaming, setIsStreaming] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showRolePicker, setShowRolePicker] = useState(false);

  const { data: conversations = [] } = useQuery<Conversation[]>({
    queryKey: ["/api/conversations"],
    queryFn: () => fetch("/api/conversations", { credentials: "include" }).then(r => r.json()),
  });

  // Load messages when conversation changes
  useEffect(() => {
    if (currentConvId) {
      fetch(`/api/conversations/${currentConvId}/messages`, { credentials: "include" })
        .then(r => r.json())
        .then(msgs => setMessages(msgs.map((m: any) => ({ role: m.role, content: m.content, id: m.id }))));
      const conv = conversations.find(c => c.id === currentConvId);
      if (conv) setCurrentRole(conv.role);
    }
  }, [currentConvId]);

  const handleNewChat = () => {
    setCurrentConvId(null);
    setMessages([]);
    navigate("/chat");
    setShowRolePicker(true);
  };

  const handleSelectConversation = (conv: Conversation) => {
    setCurrentConvId(conv.id);
    setCurrentRole(conv.role);
    navigate(`/chat/${conv.id}`);
  };

  const handleDeleteConversation = async (convId: number) => {
    await fetch(`/api/conversations/${convId}`, { method: "DELETE", credentials: "include" });
    qc.invalidateQueries({ queryKey: ["/api/conversations"] });
    if (convId === currentConvId) {
      setCurrentConvId(null);
      setMessages([]);
      navigate("/chat");
    }
  };

  const handleSend = useCallback(async (text: string) => {
    if (!text.trim() || isStreaming) return;

    const userMsg: Message = { role: "user", content: text };
    setMessages(prev => [...prev, userMsg]);
    setIsStreaming(true);

    const assistantMsg: Message = { role: "assistant", content: "" };
    setMessages(prev => [...prev, assistantMsg]);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ conversationId: currentConvId, message: text, role: currentRole }),
      });

      if (!res.body) throw new Error("No body");
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let full = "";
      let newConvId: number | null = null;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          try {
            const data = JSON.parse(line.slice(6));
            if (data.conversationId && !currentConvId) newConvId = data.conversationId;
            if (data.content) {
              full += data.content;
              setMessages(prev => {
                const updated = [...prev];
                updated[updated.length - 1] = { role: "assistant", content: full };
                return updated;
              });
            }
            if (data.done && data.conversationId) newConvId = data.conversationId;
          } catch {}
        }
      }

      if (newConvId && !currentConvId) {
        setCurrentConvId(newConvId);
        navigate(`/chat/${newConvId}`, { replace: true });
      }
      qc.invalidateQueries({ queryKey: ["/api/conversations"] });
    } catch {
      setMessages(prev => {
        const updated = [...prev];
        updated[updated.length - 1] = { role: "assistant", content: "Sorry, something went wrong. Please try again." };
        return updated;
      });
    } finally {
      setIsStreaming(false);
    }
  }, [currentConvId, currentRole, isStreaming]);

  const roleMeta = ROLE_META[currentRole] || ROLE_META.general;

  return (
    <div style={{ display: "flex", height: "100vh", background: "var(--bg)", overflow: "hidden" }}>
      {/* Sidebar */}
      <ChatSidebar
        open={sidebarOpen}
        conversations={conversations}
        currentId={currentConvId}
        user={user!}
        onNew={handleNewChat}
        onSelect={handleSelectConversation}
        onDelete={handleDeleteConversation}
        onToggle={() => setSidebarOpen(o => !o)}
        onLogout={() => logoutMutation.mutate()}
      />

      {/* Main */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        {/* Top bar */}
        <div style={{ height: 60, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 24px", borderBottom: "1px solid var(--border)", flexShrink: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            {!sidebarOpen && (
              <button onClick={() => setSidebarOpen(true)} style={{ color: "var(--text2)", padding: 8, borderRadius: 8, transition: "background 0.2s" }} onMouseEnter={e => (e.currentTarget.style.background = "var(--bg3)")} onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
              </button>
            )}
            <button onClick={() => setShowRolePicker(true)}
              style={{ display: "flex", alignItems: "center", gap: 10, background: "var(--bg3)", border: "1px solid var(--border2)", borderRadius: 10, padding: "7px 14px", transition: "all 0.2s", cursor: "pointer" }}
              onMouseEnter={e => { (e.currentTarget.style.borderColor) = roleMeta.color; }}
              onMouseLeave={e => { (e.currentTarget.style.borderColor) = "var(--border2)"; }}>
              <span style={{ fontSize: 18 }}>{roleMeta.emoji}</span>
              <div>
                <div style={{ fontSize: 12, color: "var(--text3)", lineHeight: 1 }}>Talking to</div>
                <div style={{ fontSize: 14, fontWeight: 600, color: roleMeta.color, lineHeight: 1.4 }}>{roleMeta.name}</div>
              </div>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: "var(--text3)", marginLeft: 4 }}><polyline points="6 9 12 15 18 9"/></svg>
            </button>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "#ef4444", fontWeight: 600 }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#ef4444", animation: "pulse 1.5s ease-in-out infinite", boxShadow: "0 0 6px #ef4444" }} />
            ON AIR
          </div>
        </div>

        <ChatArea
          messages={messages}
          isStreaming={isStreaming}
          roleMeta={roleMeta}
          onSend={handleSend}
          isEmpty={messages.length === 0}
          currentRole={currentRole}
          onRoleClick={() => setShowRolePicker(true)}
        />
      </div>

      {showRolePicker && (
        <RolePickerModal
          currentRole={currentRole}
          onSelect={(role) => { setCurrentRole(role); setShowRolePicker(false); }}
          onClose={() => setShowRolePicker(false)}
        />
      )}
    </div>
  );
}
