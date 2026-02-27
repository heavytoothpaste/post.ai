/** Apps we can connect to. Shared by home page and dashboard. Logos from uploads in /logos/ */
export const CONNECTED_APPS = [
  { id: "gmail", name: "Gmail", letter: "G", color: "#ea4335", logoUrl: "/logos/gmail.png" },
  { id: "chatgpt", name: "ChatGPT", letter: "C", color: "#10a37f", logoUrl: "/logos/openai.webp" },
  { id: "slack", name: "Slack", letter: "S", color: "#4a154b", logoUrl: "/logos/slack.png" },
  { id: "notion", name: "Notion", letter: "N", color: "#000000", logoUrl: "/logos/notion.png" },
  { id: "messages", name: "Messages", letter: "M", color: "#34c759", logoUrl: "/logos/messages.png" },
  { id: "calendar", name: "Calendar", letter: "Cal", color: "#4285f4", logoUrl: "/logos/calendar.png" },
  { id: "googledrive", name: "Google Drive", letter: "D", color: "#4285f4", logoUrl: "/logos/googledrive.png" },
  { id: "x", name: "X", letter: "X", color: "#000000", logoUrl: "/logos/x.png" },
] as const;

export type ProviderId = (typeof CONNECTED_APPS)[number]["id"];
