const USER_ID_KEY = "postai_userId";

export function getUserId(): string {
  if (typeof window === "undefined") return "";
  let id = localStorage.getItem(USER_ID_KEY);
  if (!id) {
    id = "user_" + Math.random().toString(36).slice(2, 12);
    localStorage.setItem(USER_ID_KEY, id);
  }
  return id;
}

export function getApiBase(): string {
  if (typeof window === "undefined") return "";
  return localStorage.getItem("postai_apiBase") || window.location.origin;
}

export function setApiBase(url: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem("postai_apiBase", url);
}
