import { useState } from 'react'
import './App.css'
import { sendToTJ } from './engine/chatManager'
import { clearConversation } from './engine/conversationManager'

interface UIMessage {
  role: 'user' | 'assistant'
  content: string
}

function App() {
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState<UIMessage[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function sendMessage() {
    const text = message.trim()

    if (!text || loading) return

    setMessage('')
    setError('')
    setMessages(old => [...old, { role: 'user', content: text }])
    setLoading(true)

    try {
      const reply = await sendToTJ(text)

      setMessages(old => [
        ...old,
        { role: 'assistant', content: reply }
      ])
    } catch (err) {
      console.error('TJ error:', err)

      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong while loading TJ.'
      )
    } finally {
      setLoading(false)
    }
  }

  function newChat() {
    if (loading) return

    clearConversation()
    setMessages([])
    setError('')
    setMessage('')
  }

  return (
    <main className="app">
      <aside className="sidebar">
        <h2>TJ</h2>
        <p>AI ENGINE</p>

        <button onClick={newChat}>
          + New Chat
        </button>

        <div className="model-status">
          <span className="dot" />
          Local AI Engine
        </div>
      </aside>

      <section className="chat-area">
        <header>
          <h3>TJ AI Assistant</h3>
          <span>Local AI Engine</span>
        </header>

        <div className="messages">
          {messages.length === 0 ? (
            <div className="welcome">
              <h1>Hello, I'm TJ.</h1>
              <p>Your personal AI engine starts here.</p>
            </div>
          ) : (
            messages.map((item, index) => (
              <div
                className={`message ${item.role}`}
                key={index}
              >
                {item.content}
              </div>
            ))
          )}

          {loading && (
            <div className="message assistant">
              TJ is thinking...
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
            placeholder="Ask TJ anything..."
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