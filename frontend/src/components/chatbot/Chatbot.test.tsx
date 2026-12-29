import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Chatbot } from './Chatbot'
import { sendChatMessage } from '../../services/chatService'
import { axe } from 'jest-axe'
import { toHaveNoViolations } from 'jest-axe'

expect.extend(toHaveNoViolations)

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
    expect(screen.getByRole('dialog', { name: 'Portfolio assistant chat' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Close chat' }))
    expect(screen.queryByRole('dialog', { name: 'Portfolio assistant chat' })).not.toBeInTheDocument()
  })

  it('sends the contact details suggested prompt', async () => {
    const user = userEvent.setup()
    mockedSendChatMessage.mockResolvedValue('You can contact Arman by email or phone.')
    render(<Chatbot />)

    await user.click(screen.getByRole('button', { name: 'Open portfolio assistant' }))
    await user.click(screen.getByRole('button', { name: 'How can I contact Arman?' }))

    expect(mockedSendChatMessage).toHaveBeenCalledWith(
      'How can I contact Arman?',
      [],
      expect.any(AbortSignal),
    )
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

  it('renders mailto addresses as plain text', async () => {
    const user = userEvent.setup()
    mockedSendChatMessage.mockResolvedValue(
      'Email: armanmaloles@gmail.com\n(mailto:armanmaloles@gmail.com)',
    )
    render(<Chatbot />)
    await user.click(screen.getByRole('button', { name: 'Open portfolio assistant' }))
    await user.type(screen.getByLabelText('Message the assistant'), 'email')
    await user.keyboard('{Enter}')

    expect(await screen.findByText(/Email: armanmaloles@gmail.com/)).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /gmail/ })).not.toBeInTheDocument()
    expect(screen.queryByText(/mailto:/)).not.toBeInTheDocument()
  })

  it('renders Markdown bold, bullets, and code', async () => {
    const user = userEvent.setup()
    mockedSendChatMessage.mockResolvedValue(
      '**Education:** Test University\n\n- React\n- TypeScript\n\n`npm run dev`',
    )
    render(<Chatbot />)
    await user.click(screen.getByRole('button', { name: 'Open portfolio assistant' }))
    await user.type(screen.getByLabelText('Message the assistant'), 'education')
    await user.keyboard('{Enter}')

    expect(await screen.findByText('Education:')).toBeInTheDocument()
    expect(screen.getByRole('list')).toBeInTheDocument()
    expect(screen.getByText('npm run dev')).toBeInTheDocument()
  })

  it('offers retry after an API failure', async () => {
    const user = userEvent.setup()
    mockedSendChatMessage
      .mockRejectedValueOnce(new Error('Assistant unavailable.'))
      .mockResolvedValueOnce('Arman develops full-stack applications.')
    render(<Chatbot />)
    await user.click(screen.getByRole('button', { name: 'Open portfolio assistant' }))
    await user.type(screen.getByLabelText('Message the assistant'), 'What do you build?')
    await user.keyboard('{Enter}')

    expect(await screen.findByRole('button', { name: 'Try again' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Try again' }))

    expect(await screen.findByText('Arman develops full-stack applications.')).toBeInTheDocument()
    expect(mockedSendChatMessage).toHaveBeenCalledTimes(2)
  })

  it('covers the common portfolio question buttons', async () => {
    const user = userEvent.setup()
    mockedSendChatMessage.mockResolvedValue('Here is the portfolio answer.')
    render(<Chatbot />)
    await user.click(screen.getByRole('button', { name: 'Open portfolio assistant' }))

    expect(screen.getByRole('button', { name: 'Tell me about yourself.' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'What are your technical skills?' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'What projects have you developed?' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'How can I contact Arman?' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Are you currently looking for an internship?' })).toBeInTheDocument()
  })

  it('opens a fixed chatbot layout on a mobile viewport', async () => {
    const user = userEvent.setup()
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 375 })
    render(<Chatbot />)

    await user.click(screen.getByRole('button', { name: 'Open portfolio assistant' }))
    expect(screen.getByRole('dialog', { name: 'Portfolio assistant chat' })).toBeInTheDocument()
  })

  it('has no automated accessibility violations when open', async () => {
    const user = userEvent.setup()
    const { container } = render(<Chatbot />)
    await user.click(screen.getByRole('button', { name: 'Open portfolio assistant' }))

    expect(await axe(container)).toHaveNoViolations()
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
