import { useState, useEffect, useCallback } from "react";
import { v4 as uuidv4 } from "uuid";
import ChatWindow from "./components/ChatWindow";
import ChatInput from "./components/ChatInput";
import UserSelectModal from "./components/UserSelectModal";
import ConversationSidebar from "./components/ConversationSidebar";
import { api } from "./services/api";
import "./App.css";

/**
 * Main Application Component.
 * Orchestrates the global state of the Chatbot, tying together User identity selection,
 * active conversation threads, and the message streaming logic from the API.
 */
export default function App() {
  // ── User state ──
  const [currentUser, setCurrentUser] = useState(null);
  const [showUserModal, setShowUserModal] = useState(true);

  // ── Conversation state ──
  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [streamingContent, setStreamingContent] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // ── Load conversations when user is selected ──
  /**
   * Effect Hook: User Session Initialization.
   * Runs exactly when `currentUser` changes. Automatically fetches to hydrate the sidebar
   * with the user's historical conversations, and opens the most recent one by default.
   */
  useEffect(() => {
    if (!currentUser) return;
    api
      .getUserConversations(currentUser.id)
      .then((data) => {
        setConversations(data);
        // If there are conversations, load the most recent one
        if (data.length > 0) {
          setActiveConversationId(data[0].id);
        }
      })
      .catch(console.error);
  }, [currentUser]);

  // ── Load messages when active conversation changes ──
  /**
   * Effect Hook: Conversation Thread Swapping.
   * Runs when the user clicks a different Chat Session in the Sidebar.
   * Wipes current screen state and fetches the historical message list for the chosen thread.
   */
  useEffect(() => {
    if (!activeConversationId) {
      setMessages([]);
      return;
    }
    api
      .getHistory(activeConversationId)
      .then(setMessages)
      .catch(console.error);
  }, [activeConversationId]);

  // ── User selection ──
  const handleSelectUser = (user) => {
    setCurrentUser(user);
    setShowUserModal(false);
    setMessages([]);
    setActiveConversationId(null);
    setConversations([]);
  };

  const handleSwitchUser = () => {
    setCurrentUser(null);
    setShowUserModal(true);
    setMessages([]);
    setActiveConversationId(null);
    setConversations([]);
    setStreamingContent("");
    setSidebarOpen(false);
  };

  // ── New chat ──
  const handleNewChat = () => {
    const newId = uuidv4();
    setActiveConversationId(newId);
    setMessages([]);
    setStreamingContent("");
    setSidebarOpen(false);
  };

  // ── Select existing conversation ──
  const handleSelectConversation = (convId) => {
    setActiveConversationId(convId);
    setStreamingContent("");
    setSidebarOpen(false);
  };

  // ── Send message ──
  /**
   * Primary Chat Submission Logic.
   * Posts the User's text to the backend and recursively processes the Server-Sent-Events (SSE) stream.
   * Decodes streaming chunks (tokens) in real-time, buffering them to state so the chat window types out
   * smoothly before solidifying into a finalized historical message object.
   */
  const handleSend = useCallback(
    async (text) => {
      if (!currentUser) return;

      // Ensure we have a session ID
      let sessionId = activeConversationId;
      if (!sessionId) {
        sessionId = uuidv4();
        setActiveConversationId(sessionId);
      }

      const tempUserMsg = {
        id: Date.now(),
        role: "user",
        content: text,
        created_at: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, tempUserMsg]);
      setIsStreaming(true);
      setStreamingContent("");

      try {
        const response = await api.streamMessage(
          sessionId,
          text,
          currentUser.id
        );

        if (!response.ok) throw new Error("Stream request failed");

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let accumulated = "";
        let buffer = "";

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

              if (data.done) {
                setMessages((prev) => [
                  ...prev,
                  {
                    id: Date.now() + 1,
                    role: "assistant",
                    content: accumulated,
                    created_at: new Date().toISOString(),
                  },
                ]);
                setStreamingContent("");
              } else if (data.token) {
                accumulated += data.token;
                setStreamingContent(accumulated);
              }
            } catch {
              // skip malformed JSON lines
            }
          }
        }

        // Refresh conversation list to update sidebar
        if (currentUser) {
          api.getUserConversations(currentUser.id).then(setConversations).catch(console.error);
        }
      } catch (err) {
        console.error("Stream error:", err);
        setStreamingContent("");
        setMessages((prev) => [
          ...prev,
          {
            id: Date.now() + 2,
            role: "assistant",
            content: "⚠️ Error: could not reach the assistant.",
            created_at: new Date().toISOString(),
          },
        ]);
      } finally {
        setIsStreaming(false);
      }
    },
    [activeConversationId, currentUser]
  );

  // ── Delete conversation ──
  const handleDeleteChat = async () => {
    if (!activeConversationId) return;
    await api.clearConversation(activeConversationId);
    setConversations((prev) =>
      prev.filter((c) => c.id !== activeConversationId)
    );
    handleNewChat();
    // Refresh conversation list
    if (currentUser) {
      api.getUserConversations(currentUser.id).then(setConversations).catch(console.error);
    }
  };

  // ── Render ──
  if (showUserModal) {
    return <UserSelectModal onSelectUser={handleSelectUser} />;
  }

  return (
    <div className="app-layout">
      <ConversationSidebar
        conversations={conversations}
        activeConversationId={activeConversationId}
        onSelectConversation={handleSelectConversation}
        onNewChat={handleNewChat}
        userName={currentUser?.label || ""}
        onSwitchUser={handleSwitchUser}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
      />

      <main className="app-main">
        <div className="app-container">
          <header className="app-header">
            <div className="header-left">
              <h1 className="app-title">Terminal Chat Assistant</h1>
              <span className="user-badge">{currentUser?.label}</span>
            </div>
            <div className="header-actions">
              <button className="btn-clear" onClick={handleNewChat}>
                + New Chat
              </button>
              {activeConversationId && messages.length > 0 && (
                <button
                  className="btn-clear btn-delete"
                  onClick={handleDeleteChat}
                >
                  🗑 Delete
                </button>
              )}
            </div>
          </header>

          <ChatWindow
            messages={messages}
            streamingContent={streamingContent}
          />

          <ChatInput onSend={handleSend} disabled={isStreaming} />
        </div>
      </main>
    </div>
  );
}
