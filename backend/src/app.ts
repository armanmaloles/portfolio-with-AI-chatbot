import cors from 'cors'
import express, { type Request } from 'express'
import { rateLimit, type AugmentedRequest } from 'express-rate-limit'
import helmet from 'helmet'
import { env } from './config/env.js'
import { errorHandler } from './middleware/errorHandler.js'
import { createChatRouter } from './routes/chat.routes.js'
import type { ChatResponder } from './controllers/chat.controller.js'

type AppOptions = {
  respond?: ChatResponder
  chatRateLimit?: number
}

export function createApp({ respond, chatRateLimit = 20 }: AppOptions = {}) {
  const app = express()

  app.disable('x-powered-by')
  if (env.NODE_ENV === 'production') app.set('trust proxy', 1)
  app.use(helmet())
  app.use(cors({ origin: env.FRONTEND_URL }))
  app.use(express.json({ limit: '16kb' }))
  app.use((request, response, next) => {
    const startedAt = process.hrtime.bigint()
    response.on('finish', () => {
      const durationMs = Number(process.hrtime.bigint() - startedAt) / 1_000_000
      console.log(JSON.stringify({
        event: 'api_request',
        method: request.method,
        path: request.path,
        status: response.statusCode,
        durationMs: Math.round(durationMs * 100) / 100,
      }))
    })
    next()
  })
  app.get('/api/health', (_request, response) => response.json({
    success: true,
    status: 'healthy',
    service: 'portfolio-chatbot-api',
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  }))
  app.use('/api/chat', rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: chatRateLimit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: (request: Request) => {
      const resetTime = (request as AugmentedRequest).rateLimit.resetTime
      return {
        success: false,
        error: 'Too many messages.',
        ...(resetTime && { retryAt: resetTime.toISOString() }),
      }
    },
  }), createChatRouter(respond))
  app.use(errorHandler)

  return app
}
