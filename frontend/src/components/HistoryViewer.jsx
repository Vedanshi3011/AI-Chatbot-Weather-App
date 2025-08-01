import React, { useEffect, useState } from "react";

const Historyviewer = () => {
  const [history, setHistory] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await fetch("http://localhost:3001/api/history");
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

        const data = await res.json();
        setHistory(data);
      } catch (err) {
        console.error("Failed to fetch history:", err);
        setError("Unable to load history.");
      }
    };

    fetchHistory();
  }, []);

  return (
    <div className="history-container">
      <h2>History</h2>
      {error ? (
        <p className="error">{error}</p>
      ) : history.length === 0 ? (
        <p>No history found.</p>
      ) : (
        <ul className="history-list">
          {history.map((item, index) => (
            <li key={index} className="history-item">
              {item.type === "chat" ? (
                <>
                  <p><strong>Type:</strong> Chat</p>
                  <p><strong>User:</strong> {item.user}</p>
                  <p><strong>Bot:</strong> {item.bot}</p>
                </>
              ) : (
                <>
                  <p><strong>Type:</strong> Weather</p>
                  <p><strong>City:</strong> {item.location}</p>
                  <p><strong>Result:</strong> {item.result}</p>
                </>
              )}
              <hr />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default Historyviewer;
