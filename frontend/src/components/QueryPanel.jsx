import { useState, useRef, useEffect } from "react";
import { askQuestion } from "../services/api";

const SUGGESTED = [
  "What is this document about?",
  "Summarize the key points",
  "What are the main findings?",
];

export default function QueryPanel({ documentId, filename }) {
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const bottomRef = useRef(null);

  // Reset chat when document changes
  useEffect(() => {
    setMessages([]);
    setQuestion("");
    setError(null);
  }, [documentId]);

  // Auto-scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function handleAsk(q) {
    const text = (q || question).trim();
    if (!text || loading) return;

    const userMsg = { role: "user", content: text };
    setMessages((prev) => [...prev, userMsg]);
    setQuestion("");
    setLoading(true);
    setError(null);

    try {
      const data = await askQuestion(documentId, text);
      const aiMsg = {
        role: "ai",
        content: data.answer,
        sources: data.sources,
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      const detail = err.response?.data?.detail || "Something went wrong.";
      setError(detail);
      // Remove the user msg if we can't get an answer
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleAsk();
    }
  }

  return (
    <div className="chat-area">
      <div className="chat-messages">
        {messages.length === 0 && !loading && (
          <div className="chat-welcome">
            <div className="chat-welcome-icon">💬</div>
            <div className="chat-welcome-title">Ask anything about your document</div>
            <div className="chat-welcome-text">
              <em>{filename}</em> has been processed. Type a question below or try one of these:
            </div>
            <div className="suggested-questions">
              {SUGGESTED.map((q, i) => (
                <button
                  key={i}
                  className="suggested-q"
                  onClick={() => handleAsk(q)}
                  id={`suggested-q-${i}`}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`message ${msg.role === "user" ? "user-message" : "ai-message"}`}>
            <div className="message-avatar">
              {msg.role === "user" ? "👤" : "🤖"}
            </div>
            <div className="message-content">
              {msg.content}
              {msg.sources && msg.sources.length > 0 && (
                <div className="sources-toggle">
                  <details>
                    <summary>📎 {msg.sources.length} source chunks used</summary>
                    {msg.sources.map((s, j) => (
                      <div key={j} className="source-chip">{s}...</div>
                    ))}
                  </details>
                </div>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="typing-indicator">
            <div className="message-avatar" style={{ background: "rgba(6,182,212,0.15)", border: "1px solid rgba(6,182,212,0.2)" }}>
              🤖
            </div>
            <div className="typing-dots">
              <div className="typing-dot" />
              <div className="typing-dot" />
              <div className="typing-dot" />
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {error && (
        <div className="error-toast">
          ⚠️ {error}
          <button className="error-toast-close" onClick={() => setError(null)}>×</button>
        </div>
      )}

      <div className="chat-input-area">
        <div className="chat-input-wrapper">
          <input
            className="chat-input"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask a question about this document..."
            disabled={loading}
            id="chat-input"
          />
          <button
            className="chat-send-btn"
            onClick={() => handleAsk()}
            disabled={loading || !question.trim()}
            title="Send question"
            id="chat-send-btn"
          >
            ➤
          </button>
        </div>
      </div>
    </div>
  );
}