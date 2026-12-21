export function getToken() {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem("dinedesk_token");
}

export function getUser() {
  if (typeof window === "undefined") return null;
  try {
    return JSON.parse(window.localStorage.getItem("dinedesk_user"));
  } catch {
    return null;
  }
}

export function saveSession(token, user) {
  window.localStorage.setItem("dinedesk_token", token);
  window.localStorage.setItem("dinedesk_user", JSON.stringify(user));
}

export function clearSession() {
  window.localStorage.removeItem("dinedesk_token");
  window.localStorage.removeItem("dinedesk_user");
}

export async function apiFetch(path, options = {}) {
  const token = getToken();
  const headers = {
    ...(options.body ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };
  const response = await fetch(path, { ...options, headers });
  const data = await response.json().catch(() => ({ error: "Invalid server response" }));
  if (!response.ok) throw new Error(data.error || "Request failed");
  return data;
}
