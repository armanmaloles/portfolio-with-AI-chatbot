import type { ErrorRequestHandler } from 'express'
import { GeminiServiceError } from '../services/gemini.service.js'

export class AppError extends Error {
  constructor(readonly status: number, message: string) {
    super(message)
    this.name = 'AppError'
  }
}

export const errorHandler: ErrorRequestHandler = (error, _request, response, _next) => {
  if (error instanceof AppError) {
    console.warn(JSON.stringify({ event: 'api_error', status: error.status, message: error.message }))
    response.status(error.status).json({ success: false, error: error.message })
    return
  }

  if (error instanceof GeminiServiceError) {
    console.error(JSON.stringify({ event: 'provider_error', status: error.retryable ? 503 : 502 }))
    response.status(error.retryable ? 503 : 502).json({
      success: false,
      error: error.message,
    })
    return
  }

  if (typeof error === 'object' && error !== null && 'type' in error && error.type === 'entity.too.large') {
    response.status(413).json({ success: false, error: 'Request body is too large.' })
    return
  }

  if (error instanceof SyntaxError) {
    response.status(400).json({ success: false, error: 'Request body must be valid JSON.' })
    return
  }

  console.error('Unhandled API error')
  response.status(500).json({ success: false, error: 'An unexpected server error occurred.' })
}
