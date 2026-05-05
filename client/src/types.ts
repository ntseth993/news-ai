export type RoleKey =
  | "director"
  | "camera_operator"
  | "news_anchor"
  | "producer"
  | "script_writer"
  | "sound_engineer";

export interface Role {
  key: RoleKey;
  name: string;
  title: string;
  emoji: string;
  color: string;
  glow: string;
  description: string;
  traits: string[];
}

export interface Message {
  role: "user" | "assistant";
  content: string;
}
