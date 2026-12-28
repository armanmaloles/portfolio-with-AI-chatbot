import type { Request, Response } from 'express'
import type { ChatRequest } from '../validators/chat.schema.js'

export type ChatResponder = (request: ChatRequest) => Promise<string>

export function createChatController(respond: ChatResponder) {
  return async (request: Request, response: Response) => {
    const reply = await respond(request.body as ChatRequest)
    response.json({ success: true, reply })
  }
}
