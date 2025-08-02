import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import '../styles/Components.css';

const Chatbot = ({ onChatSent }) => {
  const [input, setInput] = useState('');
  const [chatLog, setChatLog] = useState([]);
  const [loading, setLoading] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const chatBoxRef = useRef(null);
  const { token } = useAuth();

  const handleSend = async () => {
    if (!input.trim()) return;

    const newUserMessage = { role: 'user', text: input };
    setChatLog(prev => [...prev, newUserMessage]);
    setLoading(true);

    try {
      const response = await fetch('http://localhost:3001/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ prompt: input })
      });

      const data = await response.json();
      
      if (response.ok) {
        const aiMessage = {
          role: 'ai',
          text: data?.response || '⚠️ AI failed to respond.'
        };
        setChatLog(prev => [...prev, aiMessage]);
        
        // Notify parent component that a chat was sent
        if (onChatSent) {
          onChatSent();
        }
      } else {
        setChatLog(prev => [...prev, { 
          role: 'ai', 
          text: `⚠️ Error: ${data.error || 'Failed to get response'}` 
        }]);
      }
    } catch (err) {
      console.error('Error:', err);
      setChatLog(prev => [...prev, { 
        role: 'ai', 
        text: '⚠️ Error contacting AI server.' 
      }]);
    }

    setInput('');
    setLoading(false);
  };

  const handleClearChat = () => {
    setChatLog([]);
  };

  const handleSaveChat = () => {
    const text = chatLog
      .map(entry => `${entry.role === 'user' ? 'You' : 'AI'}: ${entry.text}`)
      .join('\n\n');

    const blob = new Blob([text], { type: 'text/plain' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `chat_log_${new Date().toISOString().split('T')[0]}.txt`;
    link.click();
  };

  const toggleDarkMode = () => {
    setDarkMode(prev => !prev);
    document.body.classList.toggle('dark-mode');
  };

  useEffect(() => {
    if (chatBoxRef.current) {
      chatBoxRef.current.scrollTop = chatBoxRef.current.scrollHeight;
    }
  }, [chatLog]);

  return (
    <div className="chatbot-container">
      <div className="chatbot-header">
        <h2>AI Assistant</h2>
        <p>Ask me anything and I'll help you with intelligent responses</p>
      </div>

      {/* Utility Buttons */}
      <div className="utility-buttons">
        <button onClick={handleClearChat} className="utility-btn clear-btn">
          🗑️ Clear Chat
        </button>
        <button onClick={handleSaveChat} className="utility-btn save-btn">
          💾 Save Chat
        </button>
        <button onClick={toggleDarkMode} className="utility-btn theme-btn">
          {darkMode ? '☀️ Light' : '🌙 Dark'}
        </button>
      </div>

      {/* Chat Display */}
      <div className="chat-box" ref={chatBoxRef}>
        {chatLog.length === 0 && (
          <div className="welcome-message">
            <p>👋 Hello! I'm your AI assistant. Ask me anything!</p>
            <div className="suggested-questions">
              <p><strong>Try asking:</strong></p>
              <ul>
                <li>"What can you help me with?"</li>
                <li>"Tell me a joke"</li>
                <li>"Explain quantum computing"</li>
                <li>"Write a poem about nature"</li>
              </ul>
            </div>
          </div>
        )}
        
        {chatLog.map((entry, idx) => (
          <div key={idx} className={`message ${entry.role}-message`}>
            <div className="message-bubble">
              <div className="message-content">
                {typeof entry.text === 'string'
                  ? entry.text.split('\n').map((line, i) => (
                      <span key={i}>
                        {line}
                        {i < entry.text.split('\n').length - 1 && <br />}
                      </span>
                    ))
                  : '⚠️ Invalid message'
                }
              </div>
            </div>
          </div>
        ))}

        {loading && (
          <div className="message ai-message">
            <div className="message-bubble">
              <div className="typing-indicator">
                <span>AI is thinking</span>
                <div className="typing-dots">
                  <div className="typing-dot"></div>
                  <div className="typing-dot"></div>
                  <div className="typing-dot"></div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Input Section */}
      <div className="input-bar">
        <input
          type="text"
          className="chat-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
          placeholder="Type your message here..."
          disabled={loading}
        />
        <button 
          className="send-btn" 
          onClick={handleSend} 
          disabled={loading || !input.trim()}
        >
          {loading ? '⏳' : '➤'}
        </button>
      </div>
    </div>
  );
};

export default Chatbot;