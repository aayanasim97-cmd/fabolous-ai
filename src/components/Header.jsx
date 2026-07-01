import React, { useState, useEffect, useRef } from 'react';

export default function Header({ currentView, isAuth, name, onLogout, theme, onThemeChange }) {
  const [showThemeDropdown, setShowThemeDropdown] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowThemeDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const getHeaderDetails = () => {
    switch (currentView) {
      case 'dashboard':
        return {
          title: isAuth ? `Welcome back, ${name || 'User'}!` : 'Welcome back, Student!',
          subtitle: "Let's make today a great day for learning. Your study streak is looking strong."
        };
      case 'tutor':
        return {
          title: 'AI Study Companion',
          subtitle: 'Ask your AI Tutor any academic or general questions to get immediate, precise answers.'
        };
      case 'summarizer':
        return {
          title: 'Smart Summarizer & Notebook',
          subtitle: 'Convert complex articles, lecture notes, or textbooks into actionable summaries.'
        };
      case 'quiz':
        return {
          title: 'Flashcards & Active Recall Quizzes',
          subtitle: 'Test your understanding and retention using interactive, space-repetition mock setups.'
        };
      case 'writing':
        return {
          title: 'AI Writing & Research Coach',
          subtitle: 'Paste essay drafts to receive readability analysis, grammatical feedback, and improvements.'
        };
      case 'planner':
        return {
          title: 'Study Planner & Focus Space',
          subtitle: 'Manage tasks, block time, and stay focused using the Pomodoro method.'
        };
      default:
        return {
          title: 'StudyForge AI',
          subtitle: 'Your ultimate high-performance learning dashboard.'
        };
    }
  };

  const { title, subtitle } = getHeaderDetails();



  const selectTheme = (selectedTheme) => {
    onThemeChange(selectedTheme);
    setShowThemeDropdown(false);
  };

  const renderThemeIcon = () => {
    switch (theme) {
      case 'light':
        return (
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="5" />
            <line x1="12" y1="1" x2="12" y2="3" />
            <line x1="12" y1="21" x2="12" y2="23" />
            <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
            <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
            <line x1="1" y1="12" x2="3" y2="12" />
            <line x1="21" y1="12" x2="23" y2="12" />
            <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
            <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
          </svg>
        );
      case 'neon':
        return (
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
          </svg>
        );
      case 'dark':
      default:
        return (
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
          </svg>
        );
    }
  };

  return (
    <header className="header">
      <div className="header-meta">
        <h1>{title}</h1>
        <p className="header-subtitle">{subtitle}</p>
      </div>

      <div className="header-auth-controls">
        {/* Theme Selector Container with Dropdown Options */}
        <div className="theme-selector-container" ref={dropdownRef}>
          <button className="theme-toggle-btn" onClick={() => setShowThemeDropdown(!showThemeDropdown)} title="Select system theme">
            {renderThemeIcon()}
          </button>
          
          {showThemeDropdown && (
            <div className="theme-dropdown glass-card">
              <button className={`theme-dropdown-item ${theme === 'light' ? 'active' : ''}`} onClick={() => selectTheme('light')}>
                <span className="theme-drop-icon">☀️</span> Light Mode
              </button>
              <button className={`theme-dropdown-item ${theme === 'dark' ? 'active' : ''}`} onClick={() => selectTheme('dark')}>
                <span className="theme-drop-icon">🌙</span> Dark Mode
              </button>
              <button className={`theme-dropdown-item ${theme === 'neon' ? 'active' : ''}`} onClick={() => selectTheme('neon')}>
                <span className="theme-drop-icon">⭐</span> Neon Mode
              </button>
            </div>
          )}
        </div>

        <div className="user-profile-badge">
          <span className="profile-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </span>
          <div className="profile-details">
            <span className="profile-name">{name || 'Student'}</span>
            <button onClick={onLogout} className="logout-link-btn">Log Out</button>
          </div>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .header-meta h1 {
          font-size: 1.35rem;
          color: var(--text-primary);
          margin-bottom: 2px;
        }

        .header-subtitle {
          font-size: 0.82rem;
          color: var(--text-secondary);
        }

        .header-auth-controls {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .auth-buttons {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .auth-btn {
          padding: 8px 16px !important;
          font-size: 0.82rem !important;
          border-radius: var(--radius-md) !important;
        }

        .login-btn {
          background: rgba(255, 255, 255, 0.02) !important;
        }

        /* User badge when logged in */
        .user-profile-badge {
          display: flex;
          align-items: center;
          gap: 10px;
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid var(--border-color);
          padding: 6px 14px;
          border-radius: var(--radius-md);
        }

        .profile-icon {
          font-size: 1.1rem;
          display: flex;
          align-items: center;
        }

        .profile-details {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
        }

        .profile-name {
          font-size: 0.82rem;
          font-weight: 700;
          color: var(--text-primary);
          line-height: 1.2;
        }

        .logout-link-btn {
          background: transparent;
          border: none;
          color: var(--text-muted);
          font-size: 0.68rem;
          cursor: pointer;
          padding: 0;
          transition: color var(--transition-fast);
        }

        .logout-link-btn:hover {
          color: #f87171;
        }

        /* Modal Overlay System */
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100vw;
          height: 100vh;
          background: rgba(0, 0, 0, 0.6);
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          animation: fadeInOverlay var(--transition-fast) forwards;
        }

        @keyframes fadeInOverlay {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        .modal-card {
          width: 380px;
          max-width: 90%;
          position: relative;
          padding: 32px !important;
          animation: scaleInCard var(--transition-normal) forwards;
        }

        @keyframes scaleInCard {
          from { transform: scale(0.95); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }

        .modal-close-btn {
          position: absolute;
          top: 16px;
          right: 16px;
          background: transparent;
          border: none;
          color: var(--text-muted);
          font-size: 1.1rem;
          cursor: pointer;
          transition: color var(--transition-fast);
        }

        .modal-close-btn:hover {
          color: var(--text-primary);
        }

        .modal-card h3 {
          font-size: 1.3rem;
          color: var(--text-primary);
          margin-bottom: 6px;
        }

        .modal-desc {
          font-size: 0.8rem;
          color: var(--text-secondary);
          margin-bottom: 24px;
          line-height: 1.4;
        }

        .modal-form {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .form-group label {
          font-size: 0.75rem;
          font-weight: 600;
          color: var(--text-secondary);
        }

        .modal-submit-btn {
          width: 100%;
          margin-top: 8px;
        }

        @media (max-width: 768px) {
          .header {
            height: auto;
            flex-direction: column;
            align-items: flex-start;
            padding: 16px;
            gap: 12px;
          }
          .header-auth-controls {
            width: 100%;
            justify-content: flex-start;
          }
        }
      `}} />
    </header>
  );
}
