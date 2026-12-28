import type { ChatMessage as ChatMessageType } from '../../hooks/useChat'

function renderContent(content: string) {
  const parts = []
  const linkPattern = /\[([^\]]+)\]\s*\((https?:\/\/[^\s)]+)\)|(https?:\/\/[^\s<>\])]+)/g
  let position = 0

  for (const match of content.matchAll(linkPattern)) {
    const index = match.index
    const rawUrl = match[2] ?? match[3]
    const url = rawUrl.replace(/[.,!?;:]+$/, '')

    if (index > position) parts.push(content.slice(position, index))
    parts.push(
      <a key={index} href={url} target="_blank" rel="noreferrer">
        {match[1] ?? url}
      </a>,
      rawUrl.slice(url.length),
    )
    position = index + match[0].length
  }

  if (position < content.length) parts.push(content.slice(position))
  return parts
}

export function ChatMessage({ message }: { message: ChatMessageType }) {
  return (
    <div className={`chat-message chat-message-${message.role}`}>
      {message.role === 'assistant' && <span className="chat-avatar" aria-hidden="true">A</span>}
      <p>{renderContent(message.content)}</p>
    </div>
  )
}
