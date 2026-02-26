/** App providers with id, name, and logo (letter for minimalistic grid). */
export const PROVIDERS = [
  { id: "gmail", name: "Gmail", letter: "G", color: "#ea4335" },
  { id: "chatgpt", name: "ChatGPT", letter: "C", color: "#10a37f" },
  { id: "slack", name: "Slack", letter: "S", color: "#4a154b" },
  { id: "notion", name: "Notion", letter: "N", color: "#000000" },
  { id: "messages", name: "Messages", letter: "M", color: "#34c759" },
  { id: "calendar", name: "Calendar", letter: "Cal", color: "#4285f4" },
] as const;

export type ProviderId = (typeof PROVIDERS)[number]["id"];
