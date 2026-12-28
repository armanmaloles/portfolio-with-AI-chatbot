export function TypingIndicator() {
  return (
    <div className="chat-message chat-message-assistant" role="status" aria-label="Assistant is typing">
      <span className="chat-avatar" aria-hidden="true">A</span>
      <span className="chat-typing-dots" aria-hidden="true"><i /><i /><i /></span>
    </div>
  )
}
