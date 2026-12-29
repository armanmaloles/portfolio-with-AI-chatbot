import { MessageCircle, X } from 'lucide-react'
import { useChat } from '../../hooks/useChat'
import { ChatWindow } from './ChatWindow'
import './chatbot.css'

export function Chatbot() {
  const chat = useChat()

  return (
    <aside className="portfolio-chatbot">
      {chat.isOpen && (
        <ChatWindow
          messages={chat.messages}
          isLoading={chat.isLoading}
          error={chat.error}
          onRetry={chat.retryLastMessage}
          onClose={() => chat.setIsOpen(false)}
          onClear={chat.clearConversation}
          onSend={chat.sendMessage}
        />
      )}
      <button
        className="chat-launcher"
        type="button"
        aria-label={chat.isOpen ? 'Close portfolio assistant' : 'Open portfolio assistant'}
        aria-expanded={chat.isOpen}
        onClick={() => chat.setIsOpen(!chat.isOpen)}
      >
        {chat.isOpen ? <X size={22} /> : <MessageCircle size={22} />}
        {!chat.isOpen && <span className="chat-launcher-pulse" aria-hidden="true" />}
      </button>
    </aside>
  )
}
