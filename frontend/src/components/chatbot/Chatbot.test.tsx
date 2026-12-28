import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Chatbot } from './Chatbot'
import { sendChatMessage } from '../../services/chatService'

vi.mock('../../services/chatService', () => ({
  sendChatMessage: vi.fn(),
}))

const mockedSendChatMessage = vi.mocked(sendChatMessage)

describe('Chatbot', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('opens and closes the chat window', async () => {
    const user = userEvent.setup()
    render(<Chatbot />)

    await user.click(screen.getByRole('button', { name: 'Open portfolio assistant' }))
    expect(screen.getByRole('region', { name: 'Portfolio assistant chat' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Close chat' }))
    expect(screen.queryByRole('region', { name: 'Portfolio assistant chat' })).not.toBeInTheDocument()
  })

  it('sends a message, shows loading, and displays the assistant response', async () => {
    const user = userEvent.setup()
    let resolveReply!: (reply: string) => void
    mockedSendChatMessage.mockImplementation(() => new Promise((resolve) => { resolveReply = resolve }))
    render(<Chatbot />)
    await user.click(screen.getByRole('button', { name: 'Open portfolio assistant' }))
    await user.type(screen.getByLabelText('Message the assistant'), 'What is the Chat App?')
    await user.keyboard('{Enter}')

    expect(screen.getByRole('status', { name: 'Assistant is typing' })).toBeInTheDocument()
    expect(mockedSendChatMessage).toHaveBeenCalledWith('What is the Chat App?', [], expect.any(AbortSignal))

    resolveReply('It is a real-time messaging project.')
    expect(await screen.findByText('It is a real-time messaging project.')).toBeInTheDocument()
  })

  it('renders a duplicated Markdown URL as one clickable link', async () => {
    const user = userEvent.setup()
    mockedSendChatMessage.mockResolvedValue(
      'You can find the GitHub profile here:\n[https://github.com/armanmaloles]\n(https://github.com/armanmaloles).',
    )
    render(<Chatbot />)
    await user.click(screen.getByRole('button', { name: 'Open portfolio assistant' }))
    await user.type(screen.getByLabelText('Message the assistant'), 'github')
    await user.keyboard('{Enter}')

    const links = await screen.findAllByRole('link')
    expect(links).toHaveLength(1)
    expect(links[0]).toHaveAttribute('href', 'https://github.com/armanmaloles')
    expect(links[0]).toHaveTextContent('https://github.com/armanmaloles')
  })

  it('shows API errors and clears the temporary conversation', async () => {
    const user = userEvent.setup()
    mockedSendChatMessage.mockRejectedValue(new Error('Assistant unavailable.'))
    render(<Chatbot />)
    await user.click(screen.getByRole('button', { name: 'Open portfolio assistant' }))
    await user.type(screen.getByLabelText('Message the assistant'), 'Hello')
    fireEvent.keyDown(screen.getByLabelText('Message the assistant'), { key: 'Enter' })

    expect(await screen.findByRole('alert')).toHaveTextContent('Assistant unavailable.')
    expect(await screen.findByText('Hello')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Clear conversation' }))
    expect(screen.queryByText('Hello')).not.toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
