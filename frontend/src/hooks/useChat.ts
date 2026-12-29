import { useCallback, useRef, useState } from 'react'
import { sendChatMessage, type ChatTurn } from '../services/chatService'

export type ChatMessage = ChatTurn & { id: number }

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [lastFailedMessage, setLastFailedMessage] = useState<string | null>(null)
  const requestController = useRef<AbortController | null>(null)
  const inFlight = useRef(false)

  const sendMessage = useCallback(async (value: string) => {
    const message = value.trim()
    if (!message || inFlight.current) return

    inFlight.current = true
    setError(null)
    setLastFailedMessage(null)
    setIsLoading(true)
    setMessages((current) => [...current, {
      id: Date.now(),
      role: 'user',
      content: message,
    }])
    const history = messages.slice(-12).map(({ role, content }) => ({ role, content }))
    const controller = new AbortController()
    requestController.current = controller

    try {
      const reply = await sendChatMessage(message, history, controller.signal)
      setMessages((current) => [...current, {
        id: Date.now() + 1,
        role: 'assistant',
        content: reply,
      }])
    } catch (requestError) {
      if (!(requestError instanceof DOMException && requestError.name === 'AbortError')) {
        setError(requestError instanceof Error ? requestError.message : 'Something went wrong. Please try again.')
        setLastFailedMessage(message)
      }
    } finally {
      if (requestController.current === controller) {
        requestController.current = null
        inFlight.current = false
        setIsLoading(false)
      }
    }
  }, [messages])

  const retryLastMessage = useCallback(() => {
    if (!lastFailedMessage || inFlight.current) return

    inFlight.current = true
    setError(null)
    setIsLoading(true)
    setLastFailedMessage(null)
    const history = messages.slice(-12).map(({ role, content }) => ({ role, content }))
    const controller = new AbortController()
    requestController.current = controller

    sendChatMessage(lastFailedMessage, history, controller.signal)
      .then((reply) => {
        setMessages((current) => [...current, {
          id: Date.now() + 1,
          role: 'assistant',
          content: reply,
        }])
      })
      .catch((requestError) => {
        if (!(requestError instanceof DOMException && requestError.name === 'AbortError')) {
          setError(requestError instanceof Error ? requestError.message : 'Something went wrong. Please try again.')
          setLastFailedMessage(lastFailedMessage)
        }
      })
      .finally(() => {
        if (requestController.current === controller) {
          requestController.current = null
          inFlight.current = false
          setIsLoading(false)
        }
      })
  }, [lastFailedMessage, messages])

  const clearConversation = useCallback(() => {
    requestController.current?.abort()
    requestController.current = null
    inFlight.current = false
    setMessages([])
    setError(null)
    setLastFailedMessage(null)
    setIsLoading(false)
  }, [])

  return {
    messages,
    isOpen,
    isLoading,
    error,
    setIsOpen,
    sendMessage,
    retryLastMessage,
    clearConversation,
  }
}
