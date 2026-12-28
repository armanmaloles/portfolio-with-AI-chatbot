const prompts = [
  'Tell me about yourself.',
  'What are your technical skills?',
  'What projects have you developed?',
  'What technologies do you use for backend development?',
  'Are you currently looking for an internship?',
]

export function SuggestedPrompts({ onSelect }: { onSelect: (prompt: string) => void }) {
  return (
    <div className="chat-suggestions" aria-label="Suggested questions">
      {prompts.map((prompt) => (
        <button key={prompt} type="button" onClick={() => onSelect(prompt)}>{prompt}</button>
      ))}
    </div>
  )
}
