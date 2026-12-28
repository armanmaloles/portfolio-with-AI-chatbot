export type ChatRole = 'user' | 'assistant'
export type ChatTurn = { role: ChatRole; content: string }

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5000'

export async function sendChatMessage(
  message: string,
  history: ChatTurn[],
  signal: AbortSignal,
): Promise<string> {
  let response: Response

  try {
    response = await fetch(`${API_URL}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, history }),
      signal,
    })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    throw new Error('Could not connect to the assistant. Please try again.', { cause: error })
  }

  const payload: unknown = await response.json().catch(() => null)
  if (
    typeof payload === 'object' &&
    payload !== null &&
    'success' in payload &&
    payload.success === true &&
    'reply' in payload &&
    typeof payload.reply === 'string'
  ) {
    return payload.reply
  }

  if (
    typeof payload === 'object' &&
    payload !== null &&
    'error' in payload &&
    typeof payload.error === 'string'
  ) {
    const retryAt = 'retryAt' in payload && typeof payload.retryAt === 'string'
      ? new Date(payload.retryAt)
      : null
    if (retryAt && Number.isFinite(retryAt.getTime())) {
      const localTime = retryAt.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
      throw new Error(`${payload.error} Try again at ${localTime} (your local time).`)
    }
    throw new Error(payload.error)
  }

  throw new Error(response.ok ? 'The assistant returned an invalid response.' : 'The assistant is temporarily unavailable.')
}
