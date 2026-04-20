import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { Send, Bot, User } from 'lucide-react';

const AIChat = ({ filters, apiUrl }) => {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Halo! Saya asisten AI Anda. Tanyakan tentang insight atau tren dari data PlayStation yang sedang ditampilkan.' }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    try {
      const response = await axios.post(`${apiUrl}/chat`, {
        message: userMessage.content,
        filters: filters
      });
      
      const aiMessage = { role: 'assistant', content: response.data.reply };
      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error('Chat Error:', error);
      let errorMessage = 'Maaf, terjadi kesalahan saat menghubungi server AI.';
      
      if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      } else if (error.message) {
        errorMessage = `Error: ${error.message}`;
      }
      
      setMessages(prev => [...prev, { role: 'assistant', content: errorMessage }]);
    }
    
    setIsTyping(false);
  };

  return (
    <>
      <div className="chat-messages">
        {messages.map((msg, index) => (
          <div key={index} className={`chat-message ${msg.role}`}>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '4px', fontWeight: 'bold', fontSize: '0.85rem', color: msg.role === 'user' ? '#93c5fd' : '#c4b5fd' }}>
              {msg.role === 'user' ? <User size={14} /> : <Bot size={14} />}
              {msg.role === 'user' ? 'Anda' : 'AI Assistant'}
            </div>
            <div>{msg.content}</div>
          </div>
        ))}
        {isTyping && (
          <div className="chat-message assistant">
            <div className="typing-indicator">
              <span></span><span></span><span></span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      
      <form onSubmit={handleSend} className="chat-input-wrapper">
        <input 
          type="text" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Tanyakan analisis data..." 
          className="chat-input"
        />
        <button type="submit" disabled={!input.trim() || isTyping} className="chat-send-btn">
          <Send size={18} />
        </button>
      </form>
    </>
  );
};

export default AIChat;
