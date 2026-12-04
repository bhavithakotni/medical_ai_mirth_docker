import { useState } from 'react'

export default function App() {
  const [question, setQuestion] = useState('')
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)

  async function submitQuestion(event) {
    event.preventDefault()
    const currentQuestion = question.trim()
    if (!currentQuestion || loading) return

    setMessages(previous => [
      ...previous,
      { role: 'You', text: currentQuestion }
    ])
    setQuestion('')
    setLoading(true)

    try {
      // Nginx proxies this request to the Mirth HTTP Listener.
      // Create a Mirth channel that accepts POST /medical-ai on port 8081.
      const response = await fetch('/mirth-api/medical-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: currentQuestion })
      })

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.error || `Request failed (${response.status})`)
      }

      setMessages(previous => [
        ...previous,
        { role: 'Medical AI', text: data.reply || data.response || JSON.stringify(data) }
      ])
    } catch (error) {
      setMessages(previous => [
        ...previous,
        {
          role: 'Connection error',
          text: `${error.message}. Check that Mirth is running and that its HTTP Listener channel is deployed on port 8081 at /medical-ai.`
        }
      ])
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="page">
      <section className="panel">
        <div className="tag">REACT • MIRTH CONNECT • OLLAMA • MISTRAL</div>
        <h1>Medical AI Assistant</h1>
        <p className="subtitle">
          A local learning prototype demonstrating a React interface connected
          to an AI service through Mirth Connect.
        </p>

        <aside className="warning">
          <strong>Educational prototype only.</strong> This application is not
          a medical device and must not be used to diagnose, treat, or make
          clinical decisions. Do not submit real patient-identifiable data.
          Seek qualified medical care for personal health concerns.
        </aside>

        <section className="chat" aria-live="polite">
          {messages.length === 0 && (
            <p className="empty">
              Ask a general health-information question. For example:
              “What does blood pressure measure?”
            </p>
          )}
          {messages.map((message, index) => (
            <article
              className={`bubble ${message.role === 'You' ? 'mine' : ''}`}
              key={index}
            >
              <strong>{message.role}</strong>
              <p>{message.text}</p>
            </article>
          ))}
          {loading && <p className="waiting">Waiting for Mirth and Mistral…</p>}
        </section>

        <form onSubmit={submitQuestion}>
          <label htmlFor="question">Your question</label>
          <textarea
            id="question"
            rows="3"
            value={question}
            onChange={event => setQuestion(event.target.value)}
            placeholder="Type a general health-information question..."
          />
          <button type="submit" disabled={loading || !question.trim()}>
            {loading ? 'Sending…' : 'Send question'}
          </button>
        </form>

        <footer>Browser → Nginx → Mirth Connect → Ollama → Mistral</footer>
      </section>
    </main>
  )
}
4