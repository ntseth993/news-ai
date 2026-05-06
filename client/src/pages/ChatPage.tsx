import { useState, useRef, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import ChatSidebar from "@/components/ChatSidebar";
import ChatArea from "@/components/ChatArea";
import type { Attachment } from "@/components/ChatArea";
import RolePickerModal from "@/components/RolePickerModal";
import UpgradeModal from "@/components/UpgradeModal";
import { RoleIcon } from "@/components/RoleIcon";
import { ROLE_META } from "@/lib/roles";
import type { Message, Conversation } from "@/lib/roles";

export type { Message, Conversation };
export { ROLE_META };
export { RoleIcon };

export default function ChatPage() {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const { user, isLoading, logoutMutation } = useAuth();
  const qc = useQueryClient();

  const [messages, setMessages] = useState<Message[]>([]);
  const [currentConvId, setCurrentConvId] = useState<number | null>(id ? parseInt(id) : null);
  const [currentRole, setCurrentRole] = useState("general");
  const [isStreaming, setIsStreaming] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showRolePicker, setShowRolePicker] = useState(false);
  const [showUpgrade, setShowUpgrade] = useState(false);

  const { data: conversations = [] } = useQuery<Conversation[]>({
    queryKey: ["/api/conversations"],
    queryFn: () => fetch("/api/conversations", { credentials: "include" }).then(r => r.json()),
    enabled: !!user,
  });

  useEffect(() => {
    if (currentConvId && user) {
      fetch(`/api/conversations/${currentConvId}/messages`, { credentials: "include" })
        .then(r => r.json())
        .then(msgs => setMessages(msgs.map((m: any) => ({ role: m.role, content: m.content, id: m.id }))));
      const conv = conversations.find(c => c.id === currentConvId);
      if (conv) setCurrentRole(conv.role);
    }
  }, [currentConvId, user]);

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

  const handleSend = useCallback(async (text: string, attachments?: Attachment[]) => {
    if ((!text.trim() && (!attachments || attachments.length === 0)) || isStreaming) return;
    const userMsg: Message = { role: "user", content: text, attachments };
    setMessages(prev => [...prev, userMsg]);
    setIsStreaming(true);
    setMessages(prev => [...prev, { role: "assistant", content: "" }]);

    try {
      // For guests, send the current conversation history so the AI has context
      const guestHistory = !user
        ? messages.map(m => ({ role: m.role, content: m.content }))
        : undefined;

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          conversationId: currentConvId,
          message: text,
          role: currentRole,
          attachments: attachments?.map(a => ({ type: a.type, name: a.name, data: a.data, mimeType: a.mimeType })),
          chatHistory: guestHistory,
        }),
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
            if (data.conversationId && !currentConvId && user) newConvId = data.conversationId;
            if (data.content) {
              full += data.content;
              setMessages(prev => {
                const updated = [...prev];
                updated[updated.length - 1] = { role: "assistant", content: full };
                return updated;
              });
            }
            if (data.done && data.conversationId && user) newConvId = data.conversationId;
          } catch {}
        }
      }

      if (newConvId && !currentConvId && user) {
        setCurrentConvId(newConvId);
        navigate(`/chat/${newConvId}`, { replace: true });
      }
      if (user) qc.invalidateQueries({ queryKey: ["/api/conversations"] });
    } catch {
      setMessages(prev => {
        const updated = [...prev];
        updated[updated.length - 1] = { role: "assistant", content: "Sorry, something went wrong. Please try again." };
        return updated;
      });
    } finally {
      setIsStreaming(false);
    }
  }, [currentConvId, currentRole, isStreaming, messages, user]);

  const roleMeta = ROLE_META[currentRole] || ROLE_META.general;

  if (isLoading) {
    return <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", background: "var(--bg)" }}><div className="loader" /></div>;
  }

  return (
    <div style={{ display: "flex", height: "100vh", background: "var(--bg)", overflow: "hidden" }}>
      <ChatSidebar
        open={sidebarOpen}
        conversations={conversations}
        currentId={currentConvId}
        user={user ?? null}
        onNew={handleNewChat}
        onSelect={handleSelectConversation}
        onDelete={handleDeleteConversation}
        onToggle={() => setSidebarOpen(o => !o)}
        onLogout={() => logoutMutation.mutate()}
        onUpgrade={() => setShowUpgrade(true)}
      />

      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        {/* Top bar */}
        <div style={{ height: 60, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 24px", borderBottom: "1px solid var(--border)", flexShrink: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            {!sidebarOpen && (
              <button onClick={() => setSidebarOpen(true)} style={{ color: "var(--text2)", padding: 8, borderRadius: 8, transition: "background 0.2s" }}
                onMouseEnter={e => (e.currentTarget.style.background = "var(--bg3)")}
                onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
              </button>
            )}
            <button onClick={() => setShowRolePicker(true)}
              style={{ display: "flex", alignItems: "center", gap: 10, background: "var(--bg3)", border: `1px solid var(--border2)`, borderRadius: 10, padding: "7px 14px", transition: "all 0.2s", cursor: "pointer" }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = roleMeta.color; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border2)"; }}>
              <RoleIcon icon={roleMeta.icon} color={roleMeta.color} size={18} />
              <div>
                <div style={{ fontSize: 11, color: "var(--text3)", lineHeight: 1 }}>Talking to</div>
                <div style={{ fontSize: 14, fontWeight: 600, color: roleMeta.color, lineHeight: 1.4 }}>{roleMeta.name}</div>
              </div>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: "var(--text3)", marginLeft: 4 }}><polyline points="6 9 12 15 18 9"/></svg>
            </button>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            {user?.plan === "free" && (
              <button onClick={() => setShowUpgrade(true)}
                style={{ display: "flex", alignItems: "center", gap: 6, padding: "7px 14px", borderRadius: 8, background: "linear-gradient(135deg,#7c5cfc,#22d3ee)", color: "white", fontWeight: 600, fontSize: 13, cursor: "pointer", border: "none" }}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                Upgrade
              </button>
            )}
            {user ? (
              <div style={{ width: 28, height: 28, borderRadius: "50%", background: "var(--primary)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, color: "white" }}>
                {user.username?.[0]?.toUpperCase()}
              </div>
            ) : (
              <a href="/auth" style={{ padding: "7px 16px", borderRadius: 8, background: "var(--primary)", color: "white", fontWeight: 600, fontSize: 13, textDecoration: "none" }}>
                Sign in
              </a>
            )}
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

      {showUpgrade && user && <UpgradeModal onClose={() => setShowUpgrade(false)} />}
    </div>
  );
}

