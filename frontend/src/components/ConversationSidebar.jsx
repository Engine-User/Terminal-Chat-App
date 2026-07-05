import { useState } from "react";

/**
 * Sidebar Component.
 * Responsive component holding the list of historical chats.
 * Displays the current logged-in user at the top, facilitates swapping out active chat threads, 
 * and handles mobile toggling mechanics via `isOpen`.
 */
export default function ConversationSidebar({
  conversations,
  activeConversationId,
  onSelectConversation,
  onNewChat,
  userName,
  onSwitchUser,
  isOpen,
  onToggle,
}) {
  return (
    <>
      {/* Mobile toggle */}
      <button className="sidebar-toggle" onClick={onToggle}>
        {isOpen ? "✕" : "☰"}
      </button>

      {/* Overlay for mobile */}
      {isOpen && <div className="sidebar-overlay" onClick={onToggle} />}

      <aside className={`sidebar ${isOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-header">
          <div className="sidebar-user-info">
            <div className="sidebar-avatar">
              {userName.charAt(userName.length - 1)}
            </div>
            <span className="sidebar-username">{userName}</span>
          </div>
          <button className="btn-switch-user" onClick={onSwitchUser} title="Switch User">
            ↩
          </button>
        </div>

        <button className="btn-new-chat" onClick={onNewChat}>
          <span className="btn-icon">+</span> New Chat
        </button>

        <div className="sidebar-conversations">
          {conversations.length === 0 ? (
            <div className="sidebar-empty">
              <p>No conversations yet</p>
              <p className="sidebar-empty-hint">Start a new chat!</p>
            </div>
          ) : (
            conversations.map((conv) => (
              <button
                key={conv.id}
                className={`conversation-item ${
                  conv.id === activeConversationId ? "conversation-active" : ""
                }`}
                onClick={() => onSelectConversation(conv.id)}
              >
                <div className="conversation-icon">💬</div>
                <div className="conversation-details">
                  <span className="conversation-title">{conv.title}</span>
                  <span className="conversation-preview">
                    {conv.last_message_preview || "Empty conversation"}
                  </span>
                </div>
                <span className="conversation-count">{conv.message_count}</span>
              </button>
            ))
          )}
        </div>
      </aside>
    </>
  );
}
