/**
 * Base REST URL resolution.
 * Attempts to pull from Vite environment variables (VITE_API_URL).
 * Falls back to localhost:8000 safely during local dev.
 */
const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export const api = {
  // ── Users ──────────────────────────────────────────────────────
  async getUsers() {
    /**
     * Retrieve all system Users.
     * Hits the /chat/users GET endpoint and validates request state.
     */
    const res = await fetch(`${BASE_URL}/chat/users`);
    if (!res.ok) throw new Error("Failed to load users");
    return res.json();
  },

  async createUser(label) {
    const res = await fetch(`${BASE_URL}/chat/users`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ label }),
    });
    if (!res.ok) throw new Error("Failed to create user");
    return res.json();
  },

  // ── Conversations ─────────────────────────────────────────────
  async getUserConversations(userId) {
    /**
     * Fetch user's conversation list sidebar items.
     * Takes a specific userId and hits the nested GET endpoint logic.
     */
    const res = await fetch(`${BASE_URL}/chat/users/${userId}/conversations`);
    if (!res.ok) throw new Error("Failed to load conversations");
    return res.json();
  },

  // ── Chat ──────────────────────────────────────────────────────
  async getHistory(sessionId) {
    const res = await fetch(`${BASE_URL}/chat/${sessionId}/history`);
    if (!res.ok) throw new Error("Failed to load history");
    return res.json();
  },

  streamMessage(sessionId, message, userId) {
    /**
     * Send user chat message to the server for LLM stream generation.
     * We don't await JSON here because the backend sends Server-Sent Events holding streaming tokens natively.
     */
    return fetch(`${BASE_URL}/chat/${sessionId}/stream?user_id=${userId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message }),
    });
  },

  async clearConversation(sessionId) {
    await fetch(`${BASE_URL}/chat/${sessionId}`, { method: "DELETE" });
  },
};
