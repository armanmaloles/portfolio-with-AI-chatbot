import type { ChatMessage as ChatMessageType } from '../../hooks/useChat'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

function prepareMarkdown(content: string) {
  return content
    .replace(/\[([^\]]+)\]\s*\((mailto:[^)]+)\)/gi, '$1')
    .replace(/\(mailto:([^)]+)\)/gi, '$1')
    .replace(/mailto:([^\s<>)]+)/gi, '$1')
    .replace(/\[(https?:\/\/[^\]]+)\]\s*\((https?:\/\/[^)\s]+)\)/gi, '[$1]($2)')
    .replace(/\[(https?:\/\/[^\]]+)\]\s*\n\s*\((https?:\/\/[^)\s]+)\)/gi, '[$1]($2)')
}

export function ChatMessage({ message }: { message: ChatMessageType }) {
  return (
    <div className={`chat-message chat-message-${message.role}`}>
      {message.role === 'assistant' && <span className="chat-avatar" aria-hidden="true">A</span>}
      {message.role === 'assistant' ? (
        <div className="chat-message-content">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              a: ({ href, children }) => {
                if (!href || /^mailto:/i.test(href)) return <>{children}</>
                return <a href={href} target="_blank" rel="noreferrer">{children}</a>
              },
            }}
          >
            {prepareMarkdown(message.content)}
          </ReactMarkdown>
        </div>
      ) : (
        <p>{message.content}</p>
      )}
    </div>
  )
}
