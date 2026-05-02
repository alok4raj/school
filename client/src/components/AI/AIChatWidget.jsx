import { useState, useRef, useEffect } from 'react';
import { aiAPI } from '../../api';

export default function AIChatWidget({ schoolData }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  // Suggested questions
  const suggestions = [
    'What type of school is this?',
    'Where is this school located?',
    'What management runs this school?',
    'Is this school in a rural or urban area?',
  ];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (text) => {
    const question = text || input.trim();
    if (!question || loading) return;

    const userMsg = { role: 'user', content: question };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await aiAPI.chat(schoolData, question);
      setMessages(prev => [...prev, { role: 'ai', content: res.data.data.answer }]);
    } catch (err) {
      setMessages(prev => [...prev, {
        role: 'ai',
        content: '⚠️ AI is unavailable right now. Please check if your OpenRouter API key is configured.',
        isError: true
      }]);
    }
    setLoading(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  if (!isOpen) {
    return (
      <button
        className="ai-chat-fab"
        onClick={() => setIsOpen(true)}
        title="Ask AI about this school"
      >
        <span style={{ fontSize: '1.5rem' }}>🤖</span>
      </button>
    );
  }

  return (
    <div className="ai-chat-panel">
      {/* Header */}
      <div className="ai-chat-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '1.2rem' }}>🤖</span>
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>School AI Assistant</div>
            <div style={{ fontSize: '0.7rem', opacity: 0.7 }}>Powered by AI</div>
          </div>
        </div>
        <button
          onClick={() => setIsOpen(false)}
          style={{ background: 'none', border: 'none', color: 'white', fontSize: '1.2rem', cursor: 'pointer' }}
        >✕</button>
      </div>

      {/* Messages */}
      <div className="ai-chat-messages">
        {messages.length === 0 && (
          <div className="ai-chat-welcome">
            <p style={{ fontWeight: 600, marginBottom: '8px' }}>👋 Ask me anything about this school!</p>
            <div className="ai-suggestions">
              {suggestions.map((s, i) => (
                <button key={i} className="ai-suggestion-chip" onClick={() => sendMessage(s)}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`ai-message ${msg.role === 'user' ? 'ai-message-user' : 'ai-message-bot'} ${msg.isError ? 'ai-message-error' : ''}`}>
            {msg.content}
          </div>
        ))}

        {loading && (
          <div className="ai-message ai-message-bot ai-typing">
            <span className="ai-dot" />
            <span className="ai-dot" />
            <span className="ai-dot" />
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form className="ai-chat-input" onSubmit={handleSubmit}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about this school..."
          disabled={loading}
          autoFocus
        />
        <button type="submit" disabled={!input.trim() || loading}>
          ➤
        </button>
      </form>
    </div>
  );
}
