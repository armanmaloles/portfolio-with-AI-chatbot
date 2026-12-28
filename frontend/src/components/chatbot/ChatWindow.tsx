import { useEffect, useRef } from 'react'
import { Bot, Eraser, X } from 'lucide-react'
import type { ChatMessage as ChatMessageType } from '../../hooks/useChat'
import { ChatInput } from './ChatInput'
import { ChatMessage } from './ChatMessage'
import { SuggestedPrompts } from './SuggestedPrompts'
import { TypingIndicator } from './TypingIndicator'

type ChatWindowProps = {
  messages: ChatMessageType[]
  isLoading: boolean
  error: string | null
  onClose: () => void
  onClear: () => void
  onSend: (message: string) => void
}

export function ChatWindow({ messages, isLoading, error, onClose, onClear, onSend }: ChatWindowProps) {
  const messageList = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messageList.current?.scrollTo?.({ top: messageList.current.scrollHeight, behavior: 'smooth' })
  }, [messages, isLoading])

  return (
    <section className="portfolio-chat-window" aria-label="Portfolio assistant chat">
      <header className="chat-header">
        <span className="chat-header-icon"><Bot size={19} /></span>
        <div className="chat-header-copy">
          <strong>Portfolio Assistant</strong>
          <span><i /> Online · Ask about Arman's work</span>
        </div>
        <button type="button" aria-label="Clear conversation" title="Clear conversation" onClick={onClear}>
          <Eraser size={16} />
        </button>
        <button type="button" aria-label="Close chat" title="Close chat" onClick={onClose}>
          <X size={18} />
        </button>
      </header>

      <div className="chat-message-list" ref={messageList} aria-live="polite">
        {messages.length === 0 ? (
          <div className="chat-welcome">
            <span className="chat-welcome-icon"><Bot size={22} /></span>
            <h2>Hi, I’m Arman’s portfolio assistant.</h2>
            <p>Ask me about his projects, skills, education, or certification.</p>
            <SuggestedPrompts onSelect={onSend} />
          </div>
        ) : messages.map((message) => <ChatMessage key={message.id} message={message} />)}
        {isLoading && <TypingIndicator />}
        {error && <p className="chat-error" role="alert">{error}</p>}
      </div>

      <ChatInput disabled={isLoading} onSend={onSend} />
    </section>
  )
}
