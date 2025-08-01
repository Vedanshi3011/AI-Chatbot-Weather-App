import React, { useState, useEffect, useRef } from 'react';
import '../index.css';

const Chatbot = () => {
  const [input, setInput] = useState('');
  const [chatLog, setChatLog] = useState([]);
  const [userMessages, setUserMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const chatBoxRef = useRef(null);

  const handleSend = async () => {
    if (!input.trim()) return;

    const newUserMessage = { role: 'user', text: input };
    setChatLog(prev => [...prev, newUserMessage]);
    setUserMessages(prev => [...prev, input]);
    setLoading(true);

    try {
      const response = await fetch('http://localhost:3001/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: input })
      });

      const data = await response.json();
      const aiMessage = {
        role: 'ai',
        text: data?.response || '⚠️ AI failed to respond.'
      };

      setChatLog(prev => [...prev, aiMessage]);
    } catch (err) {
      console.error('Error:', err);
      setChatLog(prev => [...prev, { role: 'ai', text: '⚠️ Error contacting AI server.' }]);
    }

    setInput('');
    setLoading(false);
  };

  const handleClearChat = () => {
    setChatLog([]);
    setUserMessages([]);
  };

  const handleSaveChat = () => {
    const text = chatLog
      .map(entry => `${entry.role === 'user' ? 'You' : 'AI'}: ${entry.text}`)
      .join('\n\n');

    const blob = new Blob([text], { type: 'text/plain' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'chat_log.txt';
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
    <div className="col-md-6">
      <h2 className="text-center mb-3">AI Chatbot</h2>

      <div className="card p-4 rounded chatbot-card">
        {/* ✅ Utility Buttons with spacing */}
        <div className="utility-buttons">
          <button onClick={handleClearChat}>Clear</button>
          <button onClick={handleSaveChat}>Save</button>
          <button onClick={toggleDarkMode}>
            {darkMode ? 'Light Mode' : 'Dark Mode'}
          </button>
        </div>
        
        {/* ✅ Chat log display */}
        <div className="chat-box mb-3 p-3 rounded" ref={chatBoxRef}>
          {chatLog.map((entry, idx) => (
            <div key={idx} className={`message ${entry.role === 'user' ? 'user-message' : 'ai-message'}`}>
              <strong>{entry.role === 'user' ? 'You' : 'AI'}:</strong>
              <div
                className="message-content"
                dangerouslySetInnerHTML={{
                  __html: typeof entry.text === 'string'
                    ? entry.text.replace(/\n/g, '<br/>')
                    : '⚠️ Invalid message'
                }}
              />
            </div>
          ))}

          {loading && <div className="ai-message"><em>AI is typing...</em></div>}
        </div>

        {/* ✅ Input field + Send */}
        <div className="input-bar input-group">
          <input
            type="text"
            className="form-control"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask anything..."
          />
          <button className="btn btn-primary" onClick={handleSend} disabled={loading}>
            {loading ? 'Thinking...' : 'Send'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Chatbot;
