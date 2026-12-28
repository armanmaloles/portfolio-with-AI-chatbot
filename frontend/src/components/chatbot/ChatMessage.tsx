import type { ChatMessage as ChatMessageType } from '../../hooks/useChat'

export function ChatMessage({ message }: { message: ChatMessageType }) {
  return (
    <div className={`chat-message chat-message-${message.role}`}>
      {message.role === 'assistant' && <span className="chat-avatar" aria-hidden="true">A</span>}
      <p>{message.content}</p>
    </div>
  )
}
