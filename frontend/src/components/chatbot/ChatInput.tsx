import { useState, type KeyboardEvent } from 'react'
import { ArrowUp, CornerDownLeft } from 'lucide-react'

export function ChatInput({
  disabled,
  onSend,
}: {
  disabled: boolean
  onSend: (message: string) => void
}) {
  const [value, setValue] = useState('')

  const submit = () => {
    if (disabled || !value.trim()) return
    onSend(value)
    setValue('')
  }

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      submit()
    }
  }

  return (
    <form className="chat-input-form" onSubmit={(event) => { event.preventDefault(); submit() }}>
      <label className="sr-only" htmlFor="portfolio-chat-input">Message the assistant</label>
      <textarea
        id="portfolio-chat-input"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={onKeyDown}
        placeholder="Ask me about Arman's portfolio..."
        rows={1}
        maxLength={2000}
        disabled={disabled}
      />
      <button type="submit" aria-label="Send message" disabled={disabled || !value.trim()}>
        <ArrowUp size={17} />
      </button>
      <span className="chat-input-hint"><CornerDownLeft size={11} /> Enter to send · Shift + Enter for a new line</span>
    </form>
  )
}
