/**
 * Message Bubble Component.
 * Displays an individual text bubble in the chat UI.
 * Handles styling toggles based on the `role` prop (user vs assistant), and renders
 * a blinking cursor dynamically if `isStreaming` is active for this bubble.
 */
export default function MessageBubble({ role, content, isStreaming }) {
  const isUser = role === "user";

  return (
    <div className={`bubble-wrapper ${isUser ? "user-side" : "bot-side"}`}>
      <div className={`bubble ${isUser ? "bubble-user" : "bubble-bot"}`}>
        <span className="bubble-label">{isUser ? "You" : "Assistant"}</span>
        <p className="bubble-content">
          {content}
          {isStreaming && <span className="cursor-blink">▌</span>}
        </p>
      </div>
    </div>
  );
}
