import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_BASE_URL = 'http://localhost:5000/api';

function App() {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  /* ================= SEND CHAT MESSAGE ================= */
  const sendMessage = async (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const userMessage = {
      id: Date.now(),
      text: inputValue,
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setLoading(true);

    try {
      const response = await axios.post(`${API_BASE_URL}/chat`, {
        query: inputValue,
      });

      const botMessage = {
        id: Date.now() + 1,
        text: response.data.answer || 'No response generated.',
        sender: 'bot',
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      console.error('Error sending message:', error);

      const errorMessage = {
        id: Date.now() + 1,
        text: '❌ Error while generating response.',
        sender: 'bot',
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  /* ================= FILE UPLOAD ================= */
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await axios.post(
        `${API_BASE_URL}/upload`,
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } }
      );

      console.log('UPLOAD RESPONSE:', response.data);

      const chunks =
        response.data.chunksProcessed ??
        response.data.totalChunks ??
        'N/A';

      const filename =
        response.data.filename ?? file.name;

      const botMessage = {
        id: Date.now(),
        text: `✅ Document uploaded successfully! Processed ${chunks} chunks from ${filename}`,
        sender: 'bot',
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      console.error('Error uploading document:', error);

      const errorMessage = {
        id: Date.now(),
        text: `❌ Upload failed: ${
          error.response?.data?.error || error.message
        }`,
        sender: 'bot',
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="app">
      <div className="chat-container">
        <div className="chat-header">
          <h1>GenAI RAG Chat</h1>
          <p>Powered by OpenAI & Pinecone</p>
        </div>

        <div className="messages-container">
          {messages.length === 0 && (
            <div className="welcome-message">
              <h2>Welcome to GenAI RAG</h2>
              <p>Upload a PDF document and ask questions about it!</p>
            </div>
          )}

          {messages.map((message) => (
            <div
              key={message.id}
              className={`message message-${message.sender}`}
            >
              <div className="message-content">
                <p>{message.text}</p>
                <span className="message-time">
                  {message.timestamp.toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            </div>
          ))}

          {loading && (
            <div className="message message-bot">
              <div className="message-content">
                <div className="loading-spinner">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        <div className="chat-footer">
          <form className="chat-input-form" onSubmit={sendMessage}>
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Type your question..."
              disabled={loading}
              className="chat-input"
            />
            <button
              type="submit"
              disabled={loading}
              className="send-button"
            >
              {loading ? 'Sending...' : 'Send'}
            </button>
          </form>

          <label className="upload-button" htmlFor="file-upload">
            {uploading ? '⏳ Uploading...' : '📄 Upload PDF'}
          </label>

          <input
            id="file-upload"
            type="file"
            accept=".pdf"
            onChange={handleFileUpload}
            disabled={uploading}
            className="file-input"
          />
        </div>
      </div>
    </div>
  );
}

export default App;
