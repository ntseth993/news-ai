import { useState, useRef, useEffect, useCallback } from "react";
import { ROLES } from "./roles";
import type { Message, Role } from "./types";
import RoleSelector from "./components/RoleSelector";
import ChatWindow from "./components/ChatWindow";

export default function App() {
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);

  const handleSelectRole = (role: Role) => {
    setSelectedRole(role);
    setMessages([]);
  };

  const handleBack = () => {
    setSelectedRole(null);
    setMessages([]);
  };

  const handleSend = useCallback(
    async (userText: string) => {
      if (!selectedRole || isStreaming) return;

      const newMessages: Message[] = [
        ...messages,
        { role: "user", content: userText },
      ];
      setMessages(newMessages);
      setIsStreaming(true);

      const assistantMsg: Message = { role: "assistant", content: "" };
      setMessages([...newMessages, assistantMsg]);

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            role: selectedRole.key,
            messages: newMessages,
          }),
        });

        if (!res.body) throw new Error("No response body");

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let fullContent = "";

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
              if (data.done) break;
              if (data.content) {
                fullContent += data.content;
                setMessages((prev) => {
                  const updated = [...prev];
                  updated[updated.length - 1] = {
                    role: "assistant",
                    content: fullContent,
                  };
                  return updated;
                });
              }
            } catch {}
          }
        }
      } catch (err) {
        console.error("Chat error:", err);
        setMessages((prev) => {
          const updated = [...prev];
          updated[updated.length - 1] = {
            role: "assistant",
            content: "Sorry, I encountered an error. Please try again.",
          };
          return updated;
        });
      } finally {
        setIsStreaming(false);
      }
    },
    [selectedRole, messages, isStreaming]
  );

  if (!selectedRole) {
    return <RoleSelector roles={ROLES} onSelect={handleSelectRole} />;
  }

  return (
    <ChatWindow
      role={selectedRole}
      messages={messages}
      isStreaming={isStreaming}
      onSend={handleSend}
      onBack={handleBack}
    />
  );
}
