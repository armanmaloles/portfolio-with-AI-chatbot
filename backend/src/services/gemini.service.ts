import { env } from '../config/env.js'
import { gemini } from '../config/gemini.js'
import { systemPrompt } from '../prompts/systemPrompt.js'
import type { ChatRequest } from '../validators/chat.schema.js'

export class GeminiServiceError extends Error {
  constructor(
    readonly retryable: boolean,
    message: string,
  ) {
    super(message)
    this.name = 'GeminiServiceError'
  }
}

function getGeminiErrorStatus(error: unknown) {
  if (typeof error !== 'object' || error === null || !('status' in error)) return undefined
  const status = Number(error.status)
  return Number.isInteger(status) && status >= 100 && status <= 599 ? status : undefined
}

function createGeminiServiceError(status: number | undefined) {
  if (status === 400) {
    return new GeminiServiceError(
      false,
      'Gemini rejected the request. Check that GEMINI_MODEL is supported and try again.',
    )
  }

  if (status === 401 || status === 403) {
    return new GeminiServiceError(
      false,
      'Gemini denied access. Check the API key in backend/.env and confirm it has Gemini API access.',
    )
  }

  if (status === 404) {
    return new GeminiServiceError(
      false,
      'The configured Gemini model was not found. Check GEMINI_MODEL in backend/.env.',
    )
  }

  if (status === 429) {
    return new GeminiServiceError(
      true,
      'Gemini quota or rate limit reached. Check your Google AI Studio quota or try again later.',
    )
  }

  return new GeminiServiceError(true, 'Gemini is temporarily unavailable. Check the backend connection and try again.')
}

export async function generateReply({ message, history }: ChatRequest): Promise<string> {
  try {
    const response = await gemini.models.generateContent({
      model: env.GEMINI_MODEL,
      contents: [
        ...history.map(({ role, content }) => ({
          role: role === 'assistant' ? 'model' : 'user',
          parts: [{ text: content }],
        })),
        { role: 'user', parts: [{ text: message }] },
      ],
      config: {
        systemInstruction: systemPrompt,
        maxOutputTokens: 600,
      },
    })

    const reply = response.text?.trim()
    if (!reply) {
      throw new GeminiServiceError(false, 'Gemini returned an empty response. Please try a different question.')
    }
    return reply
  } catch (error) {
    if (error instanceof GeminiServiceError) throw error

    const status = getGeminiErrorStatus(error)
    console.error('Gemini request failed', { status: status ?? 'connection error' })
    throw createGeminiServiceError(status)
  }
}
