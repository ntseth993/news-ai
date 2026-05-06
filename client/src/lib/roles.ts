import type { Attachment } from "@/components/ChatArea";

export interface Message {
  role: "user" | "assistant";
  content: string;
  id?: number;
  attachments?: Attachment[];
}

export interface Conversation {
  id: number;
  title: string;
  role: string;
  updatedAt: string;
}

export const ROLE_META: Record<string, { name: string; title: string; color: string; icon: string }> = {
  general:    { name: "Seth",     title: "General Assistant",  color: "#7c5cfc", icon: "sparkles"   },
  writer:     { name: "Aria",     title: "Creative Writer",    color: "#ec4899", icon: "pencil"     },
  coder:      { name: "Dev",      title: "Code Expert",        color: "#22d3ee", icon: "code"       },
  business:   { name: "Morgan",   title: "Business Advisor",   color: "#10b981", icon: "briefcase"  },
  researcher: { name: "Dr. Nova", title: "Research Analyst",   color: "#f59e0b", icon: "search"     },
  language:   { name: "Lena",     title: "Language Coach",     color: "#f97316", icon: "globe"      },
  math:       { name: "Axiom",    title: "Math Tutor",         color: "#6366f1", icon: "calculator" },
};
