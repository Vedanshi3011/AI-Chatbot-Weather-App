import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import '../styles/Pages.css';

const HistoryPage = () => {
  const [history, setHistory] = useState([]);
  const [filteredHistory, setFilteredHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [sortOrder, setSortOrder] = useState('newest');
  const [selectedItems, setSelectedItems] = useState([]);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteMode, setDeleteMode] = useState('single'); // 'single', 'selected', 'all'
  const [itemToDelete, setItemToDelete] = useState(null);

  const { token } = useAuth();

  useEffect(() => {
    fetchHistory();
  }, []);

  useEffect(() => {
    filterAndSortHistory();
  }, [history, searchTerm, filterType, sortOrder]);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:3001/api/history?search=${searchTerm}&type=${filterType}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        setHistory(data);
        setError('');
      } else {
        setError('Failed to fetch history');
      }
    } catch (err) {
      console.error('Error fetching history:', err);
      setError('Error loading history');
    } finally {
      setLoading(false);
    }
  };

  const filterAndSortHistory = () => {
    let filtered = [...history];

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(item => {
        const searchLower = searchTerm.toLowerCase();
        return (
          (item.user && item.user.toLowerCase().includes(searchLower)) ||
          (item.bot && item.bot.toLowerCase().includes(searchLower)) ||
          (item.location && item.location.toLowerCase().includes(searchLower)) ||
          (item.result && item.result.toLowerCase().includes(searchLower))
        );
      });
    }

    // Apply type filter
    if (filterType !== 'all') {
      filtered = filtered.filter(item => item.type === filterType);
    }

    // Apply sorting
    filtered.sort((a, b) => {
      const dateA = new Date(a.createdAt);
      const dateB = new Date(b.createdAt);
      return sortOrder === 'newest' ? dateB - dateA : dateA - dateB;
    });

    setFilteredHistory(filtered);
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleDeleteSingle = (item) => {
    setItemToDelete(item);
    setDeleteMode('single');
    setShowDeleteConfirm(true);
  };

  const handleDeleteSelected = () => {
    if (selectedItems.length === 0) {
      alert('Please select items to delete');
      return;
    }
    setDeleteMode('selected');
    setShowDeleteConfirm(true);
  };

  const handleDeleteAll = () => {
    setDeleteMode('all');
    setShowDeleteConfirm(true);
  };

  const confirmDelete = async () => {
    try {
      if (deleteMode === 'single' && itemToDelete) {
        const response = await fetch(`http://localhost:3001/api/history/${itemToDelete._id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        if (response.ok) {
          setHistory(history.filter(item => item._id !== itemToDelete._id));
        } else {
          setError('Failed to delete item');
        }
      } else if (deleteMode === 'selected') {
        // Delete selected items one by one
        for (const itemId of selectedItems) {
          await fetch(`http://localhost:3001/api/history/${itemId}`, {
            method: 'DELETE',
            headers: {
              'Authorization': `Bearer ${token}`,
            },
          });
        }
        setHistory(history.filter(item => !selectedItems.includes(item._id)));
        setSelectedItems([]);
      } else if (deleteMode === 'all') {
        const response = await fetch(`http://localhost:3001/api/history?type=${filterType}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        if (response.ok) {
          if (filterType === 'all') {
            setHistory([]);
          } else {
            setHistory(history.filter(item => item.type !== filterType));
          }
        } else {
          setError('Failed to clear history');
        }
      }
    } catch (err) {
      console.error('Delete error:', err);
      setError('Error deleting items');
    } finally {
      setShowDeleteConfirm(false);
      setItemToDelete(null);
    }
  };

  const handleSelectItem = (itemId) => {
    setSelectedItems(prev => 
      prev.includes(itemId) 
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    );
  };

  const handleSelectAll = () => {
    if (selectedItems.length === filteredHistory.length) {
      setSelectedItems([]);
    } else {
      setSelectedItems(filteredHistory.map(item => item._id));
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  const exportHistory = () => {
    const dataToExport = filteredHistory.map(item => ({
      type: item.type,
      date: formatDate(item.createdAt),
      ...(item.type === 'chat' ? {
        question: item.user,
        answer: item.bot
      } : {
        location: item.location,
        weather: item.result
      })
    }));

    const dataStr = JSON.stringify(dataToExport, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `history-${filterType}-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
  };

  if (loading) {
    return (
      <div className="history-page">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading your history...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="history-page">
      <div className="page-header">
        <div className="container">
          <h1>Search History</h1>
          <p>Manage and search through your chat conversations and weather queries</p>
        </div>
      </div>

      <div className="history-content">
        <div className="container">
          {/* Controls Section */}
          <div className="history-controls">
            <div className="search-section">
              <div className="search-bar">
                <input
                  type="text"
                  placeholder="Search your history..."
                  value={searchTerm}
                  onChange={handleSearch}
                  className="search-input"
                />
                <button className="search-button">🔍</button>
              </div>
            </div>

            <div className="filter-section">
              <select 
                value={filterType} 
                onChange={(e) => setFilterType(e.target.value)}
                className="filter-select"
              >
                <option value="all">All Types</option>
                <option value="chat">Chat History</option>
                <option value="weather">Weather History</option>
              </select>

              <select 
                value={sortOrder} 
                onChange={(e) => setSortOrder(e.target.value)}
                className="sort-select"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
              </select>
            </div>

            <div className="action-section">
              <button onClick={handleSelectAll} className="btn btn-secondary">
                {selectedItems.length === filteredHistory.length ? 'Deselect All' : 'Select All'}
              </button>
              <button onClick={exportHistory} className="btn btn-primary">
                Export History
              </button>
              <button 
                onClick={handleDeleteSelected} 
                className="btn btn-danger"
                disabled={selectedItems.length === 0}
              >
                Delete Selected ({selectedItems.length})
              </button>
              <button onClick={handleDeleteAll} className="btn btn-danger">
                Clear All {filterType !== 'all' ? filterType : ''} History
              </button>
            </div>
          </div>

          {/* Stats Section */}
          <div className="history-stats">
            <div className="stat-card">
              <div className="stat-number">{filteredHistory.length}</div>
              <div className="stat-label">Total Items</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">
                {filteredHistory.filter(item => item.type === 'chat').length}
              </div>
              <div className="stat-label">Chat Conversations</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">
                {filteredHistory.filter(item => item.type === 'weather').length}
              </div>
              <div className="stat-label">Weather Queries</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">{selectedItems.length}</div>
              <div className="stat-label">Selected</div>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          {/* History Items */}
          <div className="history-items">
            {filteredHistory.length === 0 ? (
              <div className="no-history">
                <div className="no-history-icon">📝</div>
                <h3>No History Found</h3>
                <p>
                  {searchTerm 
                    ? 'No items match your search criteria.' 
                    : 'Start using the chatbot or weather service to build your history.'
                  }
                </p>
              </div>
            ) : (
              filteredHistory.map((item) => (
                <div 
                  key={item._id} 
                  className={`history-item ${selectedItems.includes(item._id) ? 'selected' : ''}`}
                >
                  <div className="item-header">
                    <div className="item-meta">
                      <input
                        type="checkbox"
                        checked={selectedItems.includes(item._id)}
                        onChange={() => handleSelectItem(item._id)}
                        className="item-checkbox"
                      />
                      <span className={`item-type ${item.type}`}>
                        {item.type === 'chat' ? '💬' : '🌤️'} {item.type.toUpperCase()}
                      </span>
                      <span className="item-date">{formatDate(item.createdAt)}</span>
                    </div>
                    <button 
                      onClick={() => handleDeleteSingle(item)}
                      className="delete-btn"
                      title="Delete this item"
                    >
                      🗑️
                    </button>
                  </div>

                  <div className="item-content">
                    {item.type === 'chat' ? (
                      <>
                        <div className="chat-question">
                          <strong>You:</strong> {item.user}
                        </div>
                        <div className="chat-answer">
                          <strong>AI:</strong> {item.bot}
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="weather-location">
                          <strong>Location:</strong> {item.location}
                        </div>
                        <div className="weather-result">
                          <strong>Weather:</strong> {item.result}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Pagination could be added here for large datasets */}
          {filteredHistory.length > 50 && (
            <div className="pagination-info">
              <p>Showing {filteredHistory.length} items. Consider using filters to narrow down results.</p>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>Confirm Deletion</h3>
            </div>
            <div className="modal-body">
              <p>
                {deleteMode === 'single' && 'Are you sure you want to delete this item?'}
                {deleteMode === 'selected' && `Are you sure you want to delete ${selectedItems.length} selected items?`}
                {deleteMode === 'all' && `Are you sure you want to delete ALL ${filterType !== 'all' ? filterType : ''} history items?`}
              </p>
              <p className="warning-text">This action cannot be undone.</p>
            </div>
            <div className="modal-actions">
              <button 
                onClick={() => setShowDeleteConfirm(false)}
                className="btn btn-secondary"
              >
                Cancel
              </button>
              <button 
                onClick={confirmDelete}
                className="btn btn-danger"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HistoryPage;