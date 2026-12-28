import { Router } from 'express'
import { createChatController, type ChatResponder } from '../controllers/chat.controller.js'
import { generateReply } from '../services/gemini.service.js'
import { chatRequestSchema } from '../validators/chat.schema.js'
import { AppError } from '../middleware/errorHandler.js'

export function createChatRouter(respond: ChatResponder = generateReply) {
  const router = Router()

  router.post('/', (request, _response, next) => {
    const parsed = chatRequestSchema.safeParse(request.body)
    if (!parsed.success) {
      next(new AppError(400, 'Please provide a valid message and conversation history.'))
      return
    }
    request.body = parsed.data
    next()
  }, createChatController(respond))

  return router
}
