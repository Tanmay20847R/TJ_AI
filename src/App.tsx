import ReactMarkdown from 'react-markdown'
import { useState } from 'react'
import './App.css'

import { sendToTJ } from './engine/chatManager'
import { clearConversation } from './engine/conversationManager'

import { sendToTJCode } from './engine/codingManager'
import { clearCodingConversation } from './engine/codingConversationManager'

interface UIMessage {
  role: 'user' | 'assistant'
  content: string
}

type Mode = 'talk' | 'code'

function App() {
  const [mode, setMode] = useState<Mode>('talk')

  const [message, setMessage] = useState('')

  const [talkMessages, setTalkMessages] = useState<UIMessage[]>([])
  const [codeMessages, setCodeMessages] = useState<UIMessage[]>([])

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const messages = mode === 'talk' ? talkMessages : codeMessages

  async function sendMessage() {
    const text = message.trim()

    if (!text || loading) return

    const currentMode = mode

    setMessage('')
    setError('')

    if (currentMode === 'talk') {
      setTalkMessages(old => [...old, { role: 'user', content: text }])
    } else {
      setCodeMessages(old => [...old, { role: 'user', content: text }])
    }

    setLoading(true)

    try {
      const reply =
        currentMode === 'talk'
          ? await sendToTJ(text)
          : await sendToTJCode(text)

      if (currentMode === 'talk') {
        setTalkMessages(old => [
          ...old,
          { role: 'assistant', content: reply }
        ])
      } else {
        setCodeMessages(old => [
          ...old,
          { role: 'assistant', content: reply }
        ])
      }
    } catch (err) {
      console.error('TJ error:', err)

      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong.'
      )
    } finally {
      setLoading(false)
    }
  }

  function newChat() {
    if (loading) return

    if (mode === 'talk') {
      clearConversation()
      setTalkMessages([])
    } else {
      clearCodingConversation()
      setCodeMessages([])
    }

    setError('')
    setMessage('')
  }

  function changeMode(nextMode: Mode) {
    if (loading || mode === nextMode) return

    setMode(nextMode)
    setError('')
    setMessage('')
  }

  return (
    <main className="app">
      <aside className="sidebar">
        <h2>TJ AI</h2>
        <p>INTELLIGENT WORKSPACE</p>

        <button onClick={newChat}>
          + New Chat
        </button>

        <div className="model-status">
          <span className="dot" />
          Online AI Engine
        </div>
      </aside>

      <section className="chat-area">
        <header>
          <h3>
            {mode === 'talk'
              ? 'TJ Intelligence'
              : 'TJ Code Engine'}
          </h3>

          <span>
            GLM-4.7-Flash · {mode === 'talk' ? 'Conversation' : 'Coding'}
          </span>
        </header>

        <nav className="mode-switch">
          <button
            className={mode === 'talk' ? 'active' : ''}
            onClick={() => changeMode('talk')}
            disabled={loading}
          >
            TJ Intelligence
          </button>

          <button
            className={mode === 'code' ? 'active' : ''}
            onClick={() => changeMode('code')}
            disabled={loading}
          >
            TJ Code Engine
          </button>
        </nav>

        <div className="messages">
          {messages.length === 0 ? (
            <div className="welcome">
              <h1>
                {mode === 'talk'
                  ? 'Think beyond limits.'
                  : 'Build beyond limits.'}
              </h1>

              <p>
                {mode === 'talk'
                  ? 'Meet TJ Intelligence — your AI conversation engine.'
                  : 'Meet TJ Code Engine — your AI-powered coding workspace.'}
              </p>
            </div>
          ) : (
            messages.map((item, index) => (
              <div
                className={`message ${item.role}`}
                key={index}
              >
                {item.role === 'assistant' ? (
                  <ReactMarkdown>{item.content}</ReactMarkdown>
                ) : (
                  item.content
                )}
              </div>
            ))
          )}

          {loading && (
            <div className="message assistant">
              {mode === 'talk'
                ? 'TJ Intelligence is thinking...'
                : 'TJ Code Engine is working...'}
            </div>
          )}

          {error && (
            <div className="message assistant">
              Error: {error}
            </div>
          )}
        </div>

        <div className="input-area">
          <input
            value={message}
            onChange={e => setMessage(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter') sendMessage()
            }}
            placeholder={
              mode === 'talk'
                ? 'Ask TJ Intelligence anything...'
                : 'Tell TJ Code Engine what to build...'
            }
            disabled={loading}
          />

          <button
            onClick={sendMessage}
            disabled={loading || !message.trim()}
          >
            {loading ? 'Wait...' : 'Send'}
          </button>
        </div>
      </section>
    </main>
  )
}

export default App