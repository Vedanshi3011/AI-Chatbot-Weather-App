import React, { useState } from 'react';
import Chatbot from '../components/Chatbot';
import HistoryViewer from '../components/HistoryViewer';
import '../styles/Pages.css';

const ChatbotPage = () => {
  const [showHistory, setShowHistory] = useState(false);
  const [refreshHistory, setRefreshHistory] = useState(0);

  const handleChatSent = () => {
    // Trigger history refresh when a new chat is sent
    setRefreshHistory(prev => prev + 1);
  };

  return (
    <div className="chatbot-page">
      <div className="page-header">
        <h1>AI ChatBot</h1>
        <p>Have intelligent conversations with our AI assistant</p>
      </div>

      <div className="chatbot-container-wrapper">
        <div className="chatbot-section">
          <Chatbot onChatSent={handleChatSent} />
        </div>

        <div className="history-toggle-section">
          <button 
            className={`history-toggle-btn ${showHistory ? 'active' : ''}`}
            onClick={() => setShowHistory(!showHistory)}
          >
            {showHistory ? '🔼 Hide History' : '🔽 Show History'}
          </button>
        </div>

        {showHistory && (
          <div className="history-section">
            <HistoryViewer 
              refreshTrigger={refreshHistory}
              filterType="chat"
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatbotPage;