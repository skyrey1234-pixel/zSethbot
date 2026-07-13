import './style.css'

const assistantReplies = [
  {
    match: ['build', 'code', 'feature', 'bug', 'deploy'],
    title: 'Ship the next step',
    points: [
      'Clarify the outcome, inputs, and deadline.',
      'Break the work into one small deliverable you can finish today.',
      'Write down the first risk so it does not surprise you later.',
    ],
  },
  {
    match: ['study', 'learn', 'explain', 'understand'],
    title: 'Learn it faster',
    points: [
      'Start with the core concept in one sentence.',
      'Compare it to something you already know.',
      'Apply it immediately with one small example.',
    ],
  },
  {
    match: ['plan', 'organize', 'schedule', 'project'],
    title: 'Turn it into a plan',
    points: [
      'Define the result, owner, and deadline.',
      'List the 3 highest-impact tasks only.',
      'Choose one task to start right now.',
    ],
  },
  {
    match: ['write', 'email', 'post', 'message'],
    title: 'Draft it clearly',
    points: [
      'Open with the main point.',
      'Keep the middle focused on facts or requests.',
      'End with a single next step.',
    ],
  },
]

const starterPrompts = [
  'Help me plan my week',
  'Explain a coding concept simply',
  'Turn an idea into a project plan',
]

const initialMessages = [
  {
    role: 'assistant',
    text: 'Hi, I am zSethbot. Tell me what you are trying to do, and I will help you turn it into a clear next step.',
  },
]

const app = document.querySelector('#app')

app.innerHTML = `
  <main class="shell">
    <section class="hero">
      <div class="hero-copy">
        <span class="eyebrow">zSethbot</span>
        <h1>Your everyday helper app</h1>
        <p class="lede">
          A lightweight web app for brainstorming, planning, and getting unstuck.
          Pick a prompt or ask for help in your own words.
        </p>
        <div class="quick-actions" id="quick-actions"></div>
      </div>

      <aside class="summary-card">
        <h2>What it does</h2>
        <ul>
          <li>Turns vague requests into concrete next steps</li>
          <li>Suggests simple plans for work, study, and writing</li>
          <li>Runs fully in the browser with no backend setup</li>
        </ul>
      </aside>
    </section>

    <section class="workspace">
      <div class="workspace-header">
        <div>
          <h2>Ask zSethbot</h2>
          <p>Type a prompt and get a focused response.</p>
        </div>
        <button class="ghost-button" id="reset-chat" type="button">Reset chat</button>
      </div>

      <div class="chat-log" id="chat-log" aria-live="polite" aria-label="Conversation"></div>

      <form class="composer" id="composer">
        <label class="sr-only" for="prompt">Message</label>
        <textarea
          id="prompt"
          name="prompt"
          rows="3"
          placeholder="Ask for help with a plan, explanation, message, or next step..."
          required
        ></textarea>
        <button class="primary-button" type="submit">Send</button>
      </form>
    </section>
  </main>
`

const quickActions = document.querySelector('#quick-actions')
const chatLog = document.querySelector('#chat-log')
const composer = document.querySelector('#composer')
const promptInput = document.querySelector('#prompt')
const resetButton = document.querySelector('#reset-chat')

function renderQuickActions() {
  quickActions.replaceChildren()

  starterPrompts.forEach((prompt) => {
    const button = document.createElement('button')
    button.className = 'chip'
    button.type = 'button'
    button.dataset.prompt = prompt
    button.textContent = prompt
    quickActions.append(button)
  })
}

function renderMessages(messages) {
  chatLog.replaceChildren()

  messages.forEach((message) => {
    const article = document.createElement('article')
    article.className = `message message-${message.role}`

    const role = document.createElement('span')
    role.className = 'message-role'
    role.textContent = message.role === 'assistant' ? 'zSethbot' : 'You'

    const content = document.createElement('p')
    content.textContent = message.text

    article.append(role, content)
    chatLog.append(article)
  })

  chatLog.scrollTop = chatLog.scrollHeight
}

function pickReply(message) {
  const normalized = message.toLowerCase()
  const matchedReply = assistantReplies.find((reply) =>
    reply.match.some((term) => normalized.includes(term)),
  )

  if (matchedReply) {
    return `${matchedReply.title}:\n• ${matchedReply.points.join('\n• ')}`
  }

  return `Here is a good next move:\n• Define the outcome in one sentence.\n• Write down the biggest blocker.\n• Start with the smallest action that gives you momentum on "${message}".`
}

const messages = [...initialMessages]
renderQuickActions()
renderMessages(messages)

function submitPrompt(text) {
  const value = text.trim()

  if (!value) {
    return
  }

  messages.push({ role: 'user', text: value })
  messages.push({ role: 'assistant', text: pickReply(value) })
  renderMessages(messages)
  promptInput.value = ''
  promptInput.focus()
}

composer.addEventListener('submit', (event) => {
  event.preventDefault()
  submitPrompt(promptInput.value)
})

quickActions.addEventListener('click', (event) => {
  const button = event.target.closest('[data-prompt]')

  if (!button) {
    return
  }

  submitPrompt(button.dataset.prompt ?? '')
})

resetButton.addEventListener('click', () => {
  messages.splice(0, messages.length, ...initialMessages)
  renderMessages(messages)
  promptInput.focus()
})
