import { useState } from "react";

/**
 * Chat Input Component.
 * Implements the textarea where users type their message. Handles preventing default
 * newlines on 'Enter' while allowing 'Shift+Enter' for multiline inputs.
 * Locks down the input temporarily when a response is currently streaming.
 */
export default function ChatInput({ onSend, disabled }) {
  const [text, setText] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text.trim() || disabled) return;
    onSend(text.trim());
    setText("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <form className="chat-input-form" onSubmit={handleSubmit}>
      <textarea
        className="chat-input"
        placeholder="Type a message... (Enter to send)"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        rows={1}
      />
      <button
        type="submit"
        className="btn-send"
        disabled={disabled || !text.trim()}
      >
        {disabled ? "..." : "Send"}
      </button>
    </form>
  );
}
