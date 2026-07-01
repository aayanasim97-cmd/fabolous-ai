// Production-grade FBISE HSSC Multi-Subject Academic Guru AI Tutor Portal
import React, { useState, useRef, useEffect } from 'react';
import { getAIResponse } from '../mockAI';
import { supabase } from '../supabaseClient';
import { useAuth } from './AuthContext';

// Dynamic KaTeX LaTeX Math rendering subcomponent
function KatexMath({ math, block = false }) {
  const containerRef = React.useRef(null);

  React.useEffect(() => {
    const renderMath = () => {
      if (window.katex && containerRef.current) {
        try {
          window.katex.render(math, containerRef.current, {
            displayMode: block,
            throwOnError: false
          });
        } catch (err) {
          console.error("KaTeX rendering error:", err);
          containerRef.current.textContent = math;
        }
      } else {
        containerRef.current.textContent = math;
      }
    };

    if (!window.katex) {
      // Dynamically load KaTeX CSS from CDN
      if (!document.getElementById('katex-css')) {
        const link = document.createElement('link');
        link.id = 'katex-css';
        link.rel = 'stylesheet';
        link.href = 'https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.css';
        document.head.appendChild(link);
      }

      // Dynamically load KaTeX JS script from CDN
      if (!document.getElementById('katex-js')) {
        const script = document.createElement('script');
        script.id = 'katex-js';
        script.src = 'https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.js';
        script.onload = renderMath;
        document.body.appendChild(script);
      } else {
        const interval = setInterval(() => {
          if (window.katex) {
            clearInterval(interval);
            renderMath();
          }
        }, 100);
      }
    } else {
      renderMath();
    }
  }, [math, block]);

  return <span ref={containerRef} className={block ? "katex-block" : "katex-inline"} />;
}

export default function StudyCompanion({ onImportFlashcards, onImportSummary }) {
  const { user } = useAuth();
  const [exportingId, setExportingId] = useState(null); // 'flashcards-<idx>' or 'note-<idx>'
  const [roomsList, setRoomsList] = useState([]);
  const [activeRoomId, setActiveRoomId] = useState(null);
  const [showOlder, setShowOlder] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: 'ai',
      text: "Assalam-o-Alaikum! 🎓 I am your FBISE Class 11 & 12 Study Companion. Ask me any question from Physics, Mathematics, or Chemistry, and I will provide you with textbook-accurate explanations, derivations, and board exam tips.",
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  // Filter Today vs Older chats
  const todayString = new Date().toDateString();
  const todayChats = roomsList.filter(room => new Date(room.created_at).toDateString() === todayString);
  const olderChats = roomsList.filter(room => new Date(room.created_at).toDateString() !== todayString);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
    const timer = setTimeout(scrollToBottom, 100);
    return () => clearTimeout(timer);
  }, [messages, isLoading]);

  // Fetch all chat rooms for the current user
  const fetchRooms = async () => {
    if (!user) return;
    try {
      const { data, error } = await supabase
        .from('rooms')
        .select('id, title, created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setRoomsList(data || []);
      
      // Auto-select the most recent room on mount if none is selected
      if (data && data.length > 0 && !activeRoomId) {
        setActiveRoomId(data[0].id);
        fetchRoomMessages(data[0].id);
      }
    } catch (err) {
      console.error("Error fetching rooms:", err);
    }
  };

  // Fetch messages of the selected room
  const fetchRoomMessages = async (roomId) => {
    try {
      const { data: dbMessages, error } = await supabase
        .from('messages')
        .select('role, content, created_at')
        .eq('room_id', roomId)
        .order('created_at', { ascending: true });

      if (error) throw error;

      if (dbMessages && dbMessages.length > 0) {
        setMessages(dbMessages.map(m => ({
          sender: m.role === 'user' ? 'user' : 'ai',
          text: m.content,
          time: new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        })));
      } else {
        setMessages([
          {
            sender: 'ai',
            text: "Assalam-o-Alaikum! 🎓 I am your FBISE Class 11 & 12 Study Companion. Ask me any question from Physics, Mathematics, or Chemistry, and I will provide you with textbook-accurate explanations, derivations, and board exam tips.",
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]);
      }
    } catch (err) {
      console.error("Error fetching room messages:", err);
    }
  };

  useEffect(() => {
    if (user) {
      fetchRooms();
    }
  }, [user]);

  const handleSelectRoom = (roomId) => {
    setActiveRoomId(roomId);
    fetchRoomMessages(roomId);
  };

  const handleNewChat = () => {
    setActiveRoomId(null);
    setMessages([
      {
        sender: 'ai',
        text: "Assalam-o-Alaikum! 🎓 I am your FBISE Class 11 & 12 Study Companion. Ask me any question from Physics, Mathematics, or Chemistry, and I will provide you with textbook-accurate explanations, derivations, and board exam tips.",
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading || !user) return;

    const userText = input;
    const userMsg = {
      sender: 'user',
      text: userText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      let currentRoomId = activeRoomId;

      // 1. Create a new room if we do not have one selected
      if (!currentRoomId) {
        const roomName = userText.length > 30 ? userText.substring(0, 30) + "..." : userText;
        const { data: newRoom, error: roomError } = await supabase
          .from('rooms')
          .insert({
            user_id: user.id,
            title: roomName
          })
          .select()
          .single();

        if (roomError) throw roomError;

        if (newRoom) {
          currentRoomId = newRoom.id;
          setActiveRoomId(currentRoomId);
          await fetchRooms();
        }
      }

      // 2. Persist the user message
      if (currentRoomId) {
        const { error: userMsgError } = await supabase
          .from('messages')
          .insert({
            room_id: currentRoomId,
            role: 'user',
            content: userText
          });
        if (userMsgError) throw userMsgError;
      }

      // 3. Query the dynamic subject API response generator
      const response = await getAIResponse(userText, 'tutor', messages);
      const responseText = typeof response === 'string' 
        ? response 
        : (response?.data?.text || response?.text || JSON.stringify(response));

      // 4. Persist the assistant response
      if (currentRoomId) {
        const { error: aiMsgError } = await supabase
          .from('messages')
          .insert({
            room_id: currentRoomId,
            role: 'assistant',
            content: responseText
          });
        if (aiMsgError) throw aiMsgError;
      }

      setMessages(prev => [...prev, {
        sender: 'ai',
        text: responseText,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);

    } catch (err) {
      console.error("Failed to process and persist chat:", err);
      setMessages(prev => [...prev, {
        sender: 'ai',
        text: "Sorry, I ran into an error while saving your chat. Let's try again!",
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  // Helper: parse raw response into clean structured HSSC FBISE sections
  const parseSections = (text) => {
    const sections = [];
    const lines = text.split('\n');
    let currentSection = { title: '', content: [] };

    for (let line of lines) {
      if (line.startsWith('### ') || line.startsWith('#### ')) {
        if (currentSection.title || currentSection.content.length > 0) {
          sections.push({ ...currentSection });
        }
        currentSection = {
          title: line.replace(/^(###|####)\s+/, '').trim(),
          content: []
        };
      } else {
        currentSection.content.push(line);
      }
    }
    if (currentSection.title || currentSection.content.length > 0) {
      sections.push(currentSection);
    }
    return sections;
  };

  // Helper: parse inline LaTeX math blocks ($A_1 v_1 = A_2 v_2$)
  const parseInlineMath = (text) => {
    const parts = text.split(/(\$[^\$]+\$)/g);
    return parts.map((part, idx) => {
      if (part.startsWith('$') && part.endsWith('$') && part.length > 2) {
        const equation = part.substring(1, part.length - 1);
        return (
          <span key={idx} className="tutor-math-inline">
            <KatexMath math={equation} block={false} />
          </span>
        );
      }
      return part;
    });
  };

  // Helper: render lines as lists, code, or math equations
  const renderSectionContent = (contentLines) => {
    const elements = [];
    let inCodeBlock = false;
    let codeContent = [];
    let currentList = [];

    const flushList = (key) => {
      if (currentList.length > 0) {
        elements.push(
          <ul key={`list-${key}`} className="tutor-list">
            {currentList.map((item, idx) => (
              <li key={idx}>{parseInlineMath(item)}</li>
            ))}
          </ul>
        );
        currentList = [];
      }
    };

    const flushCode = (key) => {
      if (codeContent.length > 0) {
        elements.push(
          <pre key={`code-${key}`} className="tutor-code-block">
            <code>{codeContent.join('\n')}</code>
          </pre>
        );
        codeContent = [];
      }
    };

    for (let i = 0; i < contentLines.length; i++) {
      const line = contentLines[i];
      const trimmed = line.trim();

      if (trimmed.startsWith('```')) {
        if (inCodeBlock) {
          flushCode(i);
          inCodeBlock = false;
        } else {
          flushList(i);
          inCodeBlock = true;
        }
        continue;
      }

      if (inCodeBlock) {
        codeContent.push(line);
        continue;
      }

      if (trimmed.startsWith('* ') || trimmed.startsWith('- ') || trimmed.startsWith('• ')) {
        const itemText = trimmed.replace(/^[\*\-\•]\s+/, '');
        currentList.push(itemText);
        continue;
      } else {
        flushList(i);
      }

      if (trimmed === '') {
        continue;
      }

      if (trimmed.startsWith('$$') && trimmed.endsWith('$$')) {
        const mathEquation = trimmed.substring(2, trimmed.length - 2).trim();
        elements.push(
          <div key={`math-block-${i}`} className="tutor-math-block">
            <KatexMath math={mathEquation} block={true} />
          </div>
        );
        continue;
      }

      elements.push(
        <p key={`p-${i}`} className="tutor-paragraph">
          {parseInlineMath(line)}
        </p>
      );
    }

    flushList(contentLines.length);
    flushCode(contentLines.length);

    return elements;
  };

  const handleExportFlashcards = (text, question, idx) => {
    if (exportingId) return;
    setExportingId(`flashcards-${idx}`);
    setTimeout(() => {
      if (onImportFlashcards) {
        onImportFlashcards(text, question);
      }
      setExportingId(null);
    }, 600);
  };

  const handleExportSummary = (text, question, idx) => {
    if (exportingId) return;
    setExportingId(`note-${idx}`);
    setTimeout(() => {
      if (onImportSummary) {
        onImportSummary(text, question);
      }
      setExportingId(null);
    }, 600);
  };

  return (
    <div className="companion-view animated-view">
      <div className="companion-layout">
        {/* Chat History Sidebar */}
        <div className="chat-sidebar">
          <button onClick={handleNewChat} className="new-chat-btn">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{marginRight: '8px'}}>
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            New Chat
          </button>
          
          <h5 className="sidebar-title">Saved Chats</h5>
          
          <div className="rooms-list">
            {/* Today's Chats Section */}
            {todayChats.map((room) => (
              <div
                key={room.id}
                className={`room-item ${activeRoomId === room.id ? 'active' : ''}`}
                onClick={() => handleSelectRoom(room.id)}
              >
                <span className="room-icon">💬</span>
                <span className="room-title">{room.title}</span>
              </div>
            ))}

            {/* View More Button for Older Chats */}
            {!showOlder && olderChats.length > 0 && (
              <button
                onClick={() => setShowOlder(true)}
                className="view-more-btn"
              >
                View More ({olderChats.length})
              </button>
            )}

            {/* Older Chats Section */}
            {showOlder && olderChats.map((room) => (
              <div
                key={room.id}
                className={`room-item ${activeRoomId === room.id ? 'active' : ''}`}
                onClick={() => handleSelectRoom(room.id)}
              >
                <span className="room-icon">💬</span>
                <span className="room-title">{room.title}</span>
              </div>
            ))}

            {roomsList.length === 0 && (
              <div className="room-item-empty" style={{color: 'var(--text-muted)', fontSize: '0.8rem', padding: '10px', textAlign: 'center'}}>
                No saved chats yet.
              </div>
            )}
          </div>
        </div>

        {/* Centered Chat box */}
        <div className="chat-pane glass-card">
          <div className="chat-header">
            <span className="chat-avatar-active">👨‍🏫</span>
            <div>
              <h4>AI Tutor</h4>
              <p className="status-indicator"><span className="dot"></span> Online Tutor</p>
            </div>
          </div>

          <div className="chat-messages">
            {messages.map((msg, i) => (
              <div key={i} className={`chat-bubble-container ${msg.sender}`}>
                <div className="chat-bubble">
                  {msg.sender === 'ai' ? (
                    <div className="tutor-dashboard">
                      {msg.text.includes('###') || msg.text.includes('####') ? (
                        parseSections(msg.text).map((section, sIdx) => {
                          if (!section.title) {
                            return (
                              <div key={sIdx} className="tutor-general-content">
                                {renderSectionContent(section.content)}
                              </div>
                            );
                          }
                          if (section.title.includes("FBISE Class") || section.title.includes("HSSC")) {
                            return (
                              <div key={sIdx} className="tutor-header-card">
                                <h3>{section.title}</h3>
                              </div>
                            );
                          }
                          return (
                            <div key={sIdx} className="tutor-section-card glass-card">
                              <h5>{section.title}</h5>
                              <div className="section-body">
                                {renderSectionContent(section.content)}
                              </div>
                            </div>
                          );
                        })
                      ) : (
                        <div className="tutor-general-content" style={{maxWidth: '100%'}}>
                          {renderSectionContent(msg.text.split('\n'))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="chat-text">{msg.text}</p>
                  )}
                  {msg.sender === 'ai' && !msg.text.includes("Assalam-o-Alaikum") && (
                    <div className="tutor-actions">
                      <button 
                        onClick={() => {
                          const precedingQuestion = i > 0 && messages[i - 1].sender === 'user' ? messages[i - 1].text : "General Study";
                          handleExportFlashcards(msg.text, precedingQuestion, i);
                        }} 
                        className="tutor-action-btn"
                        disabled={exportingId !== null}
                      >
                        {exportingId === `flashcards-${i}` ? (
                          <>
                            <div className="btn-spinner" style={{width: '12px', height: '12px', marginRight: '6px'}}></div>
                            Converting...
                          </>
                        ) : (
                          <>
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{marginRight: '6px'}}>
                              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                              <path d="m9 9.5 2 2 4-4" />
                            </svg>
                            Turn into flashcards
                          </>
                        )}
                      </button>
                      <button 
                        onClick={() => {
                          const precedingQuestion = i > 0 && messages[i - 1].sender === 'user' ? messages[i - 1].text : "General Study";
                          handleExportSummary(msg.text, precedingQuestion, i);
                        }} 
                        className="tutor-action-btn"
                        disabled={exportingId !== null}
                      >
                        {exportingId === `note-${i}` ? (
                          <>
                            <div className="btn-spinner" style={{width: '12px', height: '12px', marginRight: '6px'}}></div>
                            Saving...
                          </>
                        ) : (
                          <>
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{marginRight: '6px'}}>
                              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                              <polyline points="14 2 14 8 20 8" />
                              <line x1="16" y1="13" x2="8" y2="13" />
                              <line x1="16" y1="17" x2="8" y2="17" />
                            </svg>
                            Save as note
                          </>
                        )}
                      </button>
                    </div>
                  )}
                  <span className="chat-time">{msg.time}</span>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="chat-bubble-container ai">
                <div className="chat-bubble loading-bubble">
                  <div className="typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={handleSendMessage} className="chat-input-area">
            <input
              type="text"
              placeholder="Ask the AI Tutor a question... (e.g. 'Explain Photosynthesis')"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isLoading}
            />
             <button type="submit" className="btn-primary send-btn" disabled={!input.trim() || isLoading}>
              {isLoading ? (
                <div className="btn-spinner"></div>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="22" y1="2" x2="11" y2="13" />
                  <polygon points="22 2 15 22 11 13 2 9 22 2" />
                </svg>
              )}
            </button>
          </form>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .companion-layout {
          display: grid;
          grid-template-columns: 240px 1fr;
          gap: 24px;
          height: calc(100vh - 160px);
          min-height: 500px;
          max-width: 1100px;
          margin: 0 auto;
        }

        @media (max-width: 768px) {
          .companion-layout {
            grid-template-columns: 1fr;
          }
          .chat-sidebar {
            display: none !important;
          }
        }

        .chat-sidebar {
          display: flex;
          flex-direction: column;
          background: rgba(30, 41, 59, 0.25);
          backdrop-filter: blur(12px);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 12px;
          padding: 16px;
          overflow: hidden;
          height: 100%;
        }

        .new-chat-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 100%;
          padding: 10px 14px;
          background: linear-gradient(135deg, rgba(99, 102, 241, 0.15), rgba(168, 85, 247, 0.15));
          border: 1px dashed rgba(99, 102, 241, 0.3);
          border-radius: 8px;
          color: var(--text-primary);
          font-size: 0.85rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
          margin-bottom: 16px;
        }

        .new-chat-btn:hover {
          background: linear-gradient(135deg, rgba(99, 102, 241, 0.25), rgba(168, 85, 247, 0.25));
          border-color: rgba(99, 102, 241, 0.5);
          box-shadow: 0 0 10px rgba(99, 102, 241, 0.1);
        }

        .view-more-btn {
          width: 100%;
          padding: 8px;
          background: transparent;
          border: none;
          color: var(--text-muted);
          font-size: 0.75rem;
          font-weight: 600;
          cursor: pointer;
          transition: color 0.2s ease;
          text-align: center;
          margin: 4px 0;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 4px;
        }

        .view-more-btn:hover {
          color: var(--text-primary);
          text-decoration: underline;
        }

        .sidebar-title {
          font-size: 0.75rem;
          font-weight: 700;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.05em;
          margin-bottom: 8px;
          padding-left: 4px;
        }

        .rooms-list {
          flex: 1;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .room-item {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px;
          border-radius: 6px;
          color: var(--text-secondary);
          font-size: 0.82rem;
          cursor: pointer;
          transition: all 0.2s ease;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .room-item:hover {
          background: rgba(255, 255, 255, 0.03);
          color: var(--text-primary);
        }

        .room-item.active {
          background: rgba(99, 102, 241, 0.1);
          border: 1px solid rgba(99, 102, 241, 0.2);
          color: var(--text-primary);
        }

        .room-icon {
          font-size: 0.9rem;
          flex-shrink: 0;
        }

        .room-title {
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .chat-pane {
          display: flex;
          flex-direction: column;
          padding: 0 !important;
          overflow: hidden;
          height: 100%;
        }

        .chat-header {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 16px 24px;
          border-bottom: 1px solid var(--border-color);
          background: rgba(255, 255, 255, 0.01);
        }

        .chat-avatar-active {
          font-size: 1.8rem;
        }

        .chat-header h4 {
          font-size: 0.95rem;
          color: var(--text-primary);
        }

        .status-indicator {
          font-size: 0.75rem;
          color: var(--text-secondary);
          display: flex;
          align-items: center;
          gap: 6px;
          margin-top: 1px;
        }

        .dot {
          width: 6px;
          height: 6px;
          background: #10b981;
          border-radius: 50%;
          display: inline-block;
          box-shadow: 0 0 8px #10b981;
        }

        .chat-messages {
          flex: 1;
          padding: 24px;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .chat-bubble-container {
          display: flex;
          width: 100%;
        }

        .chat-bubble-container.user {
          justify-content: flex-end;
        }

        .chat-bubble {
          max-width: 80%;
          padding: 12px 16px;
          border-radius: var(--radius-md);
          font-size: 0.88rem;
          line-height: 1.5;
          position: relative;
        }

        .chat-bubble-container.ai .chat-bubble {
          background: transparent;
          border: none;
          max-width: 100%;
          width: 100%;
          padding: 0;
          color: var(--text-primary);
        }

        .tutor-dashboard {
          width: 100%;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .tutor-header-card {
          background: linear-gradient(135deg, rgba(99, 102, 241, 0.15), rgba(168, 85, 247, 0.15));
          border: 1px solid rgba(99, 102, 241, 0.25);
          padding: 14px 20px;
          border-radius: 12px;
          margin-bottom: 8px;
        }

        .tutor-header-card h3 {
          font-size: 1.05rem;
          font-weight: 800;
          margin: 0;
          background: linear-gradient(to right, #a5b4fc, #c084fc);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .tutor-section-card {
          background: rgba(30, 41, 59, 0.35);
          backdrop-filter: blur(12px);
          border: 1px solid rgba(255, 255, 255, 0.05);
          padding: 16px 20px;
          border-radius: 12px;
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
        }

        .tutor-section-card:hover {
          border-color: rgba(99, 102, 241, 0.2);
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
        }

        .tutor-section-card h5 {
          font-size: 0.92rem;
          font-weight: 700;
          color: var(--text-primary);
          margin: 0 0 12px 0;
          border-left: 3px solid var(--primary);
          padding-left: 10px;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .tutor-general-content {
          background: var(--bg-surface-elevated);
          border: 1px solid var(--border-color);
          padding: 14px 18px;
          border-radius: 12px;
          border-top-left-radius: 2px;
          margin-bottom: 8px;
          max-width: 85%;
        }

        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap');

        .tutor-paragraph {
          font-family: 'Outfit', system-ui, -apple-system, sans-serif;
          font-size: 0.88rem;
          color: var(--text-secondary);
          line-height: 1.6;
          margin: 0 0 10px 0;
        }

        .tutor-paragraph:last-child {
          margin-bottom: 0;
        }

        .tutor-list {
          margin: 0 0 12px 20px;
          padding: 0;
          list-style-type: square;
        }

        .tutor-list li {
          font-family: 'Outfit', system-ui, -apple-system, sans-serif;
          font-size: 0.88rem;
          color: var(--text-secondary);
          margin-bottom: 6px;
          line-height: 1.5;
        }

        .tutor-code-block {
          background: rgba(0, 0, 0, 0.4);
          border: 1px solid rgba(255, 255, 255, 0.05);
          padding: 12px 16px;
          border-radius: 8px;
          font-family: 'Courier New', Courier, monospace;
          font-size: 0.82rem;
          overflow-x: auto;
          color: #a78bfa;
          margin: 0 0 12px 0;
          line-height: 1.4;
        }

        .tutor-math-block {
          background: rgba(99, 102, 241, 0.05);
          border: 1px dashed rgba(99, 102, 241, 0.2);
          color: #818cf8;
          padding: 12px 20px;
          border-radius: 8px;
          font-size: 1.05rem;
          text-align: center;
          margin: 14px 0;
          display: flex;
          justify-content: center;
          align-items: center;
        }

        .tutor-math-inline {
          background: rgba(99, 102, 241, 0.05);
          color: #a5b4fc;
          padding: 2px 6px;
          border-radius: 4px;
          font-size: 0.95rem;
          font-weight: 600;
          margin: 0 2px;
          border: 1px solid rgba(99, 102, 241, 0.1);
          display: inline-block;
          vertical-align: middle;
        }

        .katex-block {
          display: block;
          width: 100%;
          text-align: center;
        }

        .katex-inline {
          display: inline-block;
        }

        .chat-bubble-container.user .chat-bubble {
          background: linear-gradient(135deg, var(--primary), var(--accent));
          color: white;
          border-top-right-radius: 2px;
        }

        .chat-time {
          font-size: 0.65rem;
          color: var(--text-muted);
          display: block;
          text-align: right;
          margin-top: 4px;
        }

        .chat-bubble-container.user .chat-time {
          color: rgba(255, 255, 255, 0.7);
        }

        .chat-input-area {
          padding: 16px 24px;
          border-top: 1px solid var(--border-color);
          display: flex;
          gap: 12px;
          background: rgba(0, 0, 0, 0.1);
        }

        .send-btn {
          width: 46px;
          height: 46px;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0;
          flex-shrink: 0;
        }

        .btn-spinner {
          width: 18px;
          height: 18px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        /* Loading Dots Animation */
        .loading-bubble {
          padding: 14px 20px !important;
        }

        .typing-indicator {
          display: flex;
          align-items: center;
          gap: 4px;
          height: 14px;
        }

        .typing-indicator span {
          width: 6px;
          height: 6px;
          background: var(--text-secondary);
          border-radius: 50%;
          display: inline-block;
          animation: bounce 1.3s infinite ease-in-out;
        }

        .typing-indicator span:nth-child(2) {
          animation-delay: 0.15s;
        }

        .typing-indicator span:nth-child(3) {
          animation-delay: 0.3s;
        }

        @keyframes bounce {
          0%, 60%, 100% { transform: translateY(0); }
          30% { transform: translateY(-6px); }
        }

        @media (max-width: 900px) {
          .companion-layout {
            height: 500px;
          }
        }

        .tutor-actions {
          display: flex;
          gap: 12px;
          margin-top: 14px;
          padding-left: 4px;
        }

        .tutor-action-btn {
          display: inline-flex;
          align-items: center;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.08);
          color: var(--text-secondary);
          padding: 6px 12px;
          border-radius: 6px;
          font-size: 0.78rem;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .tutor-action-btn:hover:not(:disabled) {
          background: rgba(99, 102, 241, 0.15);
          border-color: rgba(99, 102, 241, 0.3);
          color: var(--text-primary);
          box-shadow: 0 0 8px rgba(99, 102, 241, 0.1);
        }

        .tutor-action-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .tutor-action-btn svg {
          opacity: 0.8;
          transition: transform 0.2s ease;
        }

        .tutor-action-btn:hover:not(:disabled) svg {
          transform: scale(1.1);
          opacity: 1;
        }
      `}} />
    </div>
  );
}
