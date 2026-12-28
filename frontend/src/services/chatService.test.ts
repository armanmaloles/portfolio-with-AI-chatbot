import { afterEach, describe, expect, it, vi } from 'vitest'
import { sendChatMessage } from './chatService'

afterEach(() => vi.unstubAllGlobals())

describe('sendChatMessage rate-limit response', () => {
  it('shows the retry time in the visitor’s local timezone', async () => {
    const retryAt = '2030-01-02T15:04:00.000Z'
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false,
      json: async () => ({
        success: false,
        error: 'Too many messages.',
        retryAt,
      }),
    }))

    await expect(sendChatMessage('Hello', [], new AbortController().signal))
      .rejects.toThrow(
        `Too many messages. Try again at ${new Date(retryAt).toLocaleTimeString([], {
          hour: 'numeric',
          minute: '2-digit',
        })} (your local time).`,
      )
  })
})
