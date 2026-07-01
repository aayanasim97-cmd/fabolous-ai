import React from 'react';

export default function Dashboard({ onViewChange }) {
  // Core academic modules
  const modules = [
    {
      id: 'tutor',
      title: 'Socratic AI Tutor',
      tagline: 'Clarification',
      desc: 'Engage with customized teaching personas designed to guide you through complex academic topics using Socratic dialogue. Select Lila, Marcus, or Socrates.',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      ),
      color: 'var(--primary)'
    },
    {
      id: 'summarizer',
      title: 'Academic Summarizer',
      tagline: 'Condensation',
      desc: 'Condense long articles, lecture notes, or textbooks into clean bullet points, study guides, or key terms. Export summaries directly to active recall decks.',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
        </svg>
      ),
      color: 'var(--secondary)'
    },
    {
      id: 'quiz',
      title: 'Study Decks & Quizzes',
      tagline: 'Reinforcement',
      desc: 'Test your understanding and retention using interactive 3D flippable study decks. Practice active recall with self-graded multiple-choice quizzes.',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
          <line x1="9" y1="9" x2="15" y2="9" />
          <line x1="9" y1="13" x2="15" y2="13" />
        </svg>
      ),
      color: 'var(--accent)'
    },
    {
      id: 'writing',
      title: 'Writing Coach',
      tagline: 'Auditing',
      desc: 'Scan essay drafts to receive constructive grammar audits and active voice improvements. Analyzes papers for structural clarity and readability indices.',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 20h9" />
          <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
        </svg>
      ),
      color: '#f472b6'
    },
    {
      id: 'planner',
      title: 'Focus Planner & Timer',
      tagline: 'Management',
      desc: 'Schedule study checklists, allocate estimated intervals, and start adjustable Pomodoro blocks. Sound alarms and visual cues support deep focus.',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
      ),
      color: '#10b981'
    }
  ];

  // Quick Analytics mock progress data
  const progressStats = [
    { subject: 'AI Socratic Tutoring', value: 85, color: 'var(--primary)' },
    { subject: 'Calculus Spaced Recall', value: 60, color: 'var(--accent)' },
    { subject: 'Biology Condensation', value: 72, color: 'var(--secondary)' }
  ];

  // Recent Activity timeline mock logs
  const historyLogs = [
    { id: 1, action: 'Tutored by Lila (Conceptual Physics)', time: '2h ago', details: 'Discussed Newton\'s 3rd Law for 15 mins.' },
    { id: 2, action: 'Quiz Passed: Cellular Respiration', time: '4h ago', details: 'Score: 9/10 (90% accuracy)' },
    { id: 3, action: 'Document Summarized: History Ch. 4', time: 'Yesterday', details: 'Condensed 4,500 words to 5 key bullet points.' }
  ];

  return (
    <div className="internal-dashboard-view animated-view">
      {/* 1. Low-profile Welcome Header with Spacing */}
      <header className="workspace-welcome">
        <h1>Welcome back, Student!</h1>
        <p>Your academic timeline is on track. Choose a tool below to begin your study block.</p>
      </header>

      {/* 2. Optimized Active Workspace 3-Column Responsive Grid */}
      <section className="dashboard-section">
        <h3 className="section-title">Active Workspace</h3>
        <div className="academic-modules-grid">
          {modules.map((mod) => (
            <div 
              key={mod.id} 
              onClick={() => onViewChange(mod.id)}
              className="module-box glass-card group cursor-pointer relative flex flex-col justify-between p-6 rounded-2xl border transition-all duration-300 transform hover:-translate-y-1"
              style={{ 
                '--module-theme': mod.color,
                '--module-glow': mod.id === 'tutor' ? 'var(--primary-glow)' : 
                                 mod.id === 'summarizer' ? 'var(--secondary-glow)' : 
                                 mod.id === 'quiz' ? 'var(--accent-glow)' : 
                                 mod.id === 'writing' ? 'rgba(244, 114, 182, 0.2)' : 
                                 'rgba(16, 185, 129, 0.2)'
              }}
            >
              <div className="module-box-header flex justify-between items-start w-full">
                <span className="module-box-icon flex items-center justify-center w-9 h-9 rounded-lg border transition-all duration-300" style={{ color: 'var(--module-theme)' }}>
                  {mod.icon}
                </span>
                <span className="module-arrow text-slate-400 group-hover:text-[var(--module-theme)] transition-colors duration-300">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="transform transition-transform duration-300 group-hover:translate-x-1">
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                    <polyline points="12 5 19 12 12 19"></polyline>
                  </svg>
                </span>
              </div>
              
              <div className="module-box-info flex flex-col mt-4">
                <h3 className="module-box-title text-[15px] font-bold tracking-tight mb-1 text-white">{mod.title}</h3>
                
                <div className="module-text-container relative h-12 overflow-hidden">
                  <span className="hover-placeholder absolute inset-0 text-xs text-slate-400 transition-all duration-300 transform opacity-60 group-hover:opacity-0 group-hover:-translate-y-2 flex items-center pointer-events-none">
                    Hover for details
                  </span>
                  <p className="real-desc absolute inset-0 text-[11px] leading-relaxed text-slate-300 transition-all duration-300 transform opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 pointer-events-none group-hover:pointer-events-auto">
                    {mod.desc}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Small, Sleek Overview Grid for Recent Activity & Quick Analytics */}
      <div className="dashboard-overview-grid">
        {/* Quick Analytics */}
        <section className="overview-card glass-card">
          <h4 className="overview-title">Quick Analytics</h4>
          <div className="progress-bars-list">
            {progressStats.map((stat, idx) => (
              <div key={idx} className="progress-stat-item">
                <div className="progress-stat-meta">
                  <span className="stat-subject">{stat.subject}</span>
                  <span className="stat-pct">{stat.value}%</span>
                </div>
                <div className="progress-bar-track">
                  <div className="progress-bar-fill" style={{ width: `${stat.value}%`, backgroundColor: stat.color }}></div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Recent Activity */}
        <section className="overview-card glass-card">
          <h4 className="overview-title">Recent Activity</h4>
          <div className="history-timeline-list">
            {historyLogs.map(log => (
              <div key={log.id} className="history-timeline-item">
                <div className="history-item-header">
                  <span className="history-action">{log.action}</span>
                  <span className="history-time">{log.time}</span>
                </div>
                <div className="history-item-details">{log.details}</div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .internal-dashboard-view {
          display: flex;
          flex-direction: column;
          max-width: 1200px;
          margin: 0 auto;
          padding-bottom: 32px;
        }

        .workspace-welcome {
          display: flex;
          flex-direction: column;
          gap: 6px;
          margin-bottom: 2.5rem;
        }

        .workspace-welcome h1 {
          font-size: 1.7rem;
          color: var(--text-primary);
          font-weight: 700;
          letter-spacing: -0.02em;
        }

        .workspace-welcome p {
          font-size: 0.88rem;
          color: var(--text-secondary);
        }

        .dashboard-section {
          margin-bottom: 2.5rem;
        }

        .section-title {
          font-size: 0.95rem;
          color: var(--text-primary);
          margin-bottom: 16px;
          font-weight: 600;
          letter-spacing: -0.01em;
        }

        /* 3-Column Responsive Grid with Breathing Room Gaps */
        .academic-modules-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 24px;
        }

        @media (max-width: 1024px) {
          .academic-modules-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 640px) {
          .academic-modules-grid {
            grid-template-columns: 1fr;
          }
        }

        /* Compact & Unified Card size */
        .module-box {
          position: relative;
          display: flex;
          flex-direction: column;
          padding: 24px;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          height: 180px;
          justify-content: space-between;
          border-radius: var(--radius-lg);
          border: 1px solid var(--border-color);
          background: var(--glass-bg);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          overflow: hidden;
        }

        .module-box:hover {
          transform: translateY(-4px);
          border-color: var(--module-theme) !important;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.4), 0 0 15px var(--module-glow) !important;
        }

        .module-box-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 36px;
          height: 36px;
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .module-box:hover .module-box-icon {
          border-color: var(--module-theme);
          background: rgba(255, 255, 255, 0.04);
        }

        .module-arrow {
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--text-muted);
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .module-box:hover .module-arrow {
          color: var(--module-theme);
        }

        .module-box:hover .module-arrow svg {
          transform: translateX(4px);
        }

        .module-box-info {
          display: flex;
          flex-direction: column;
          margin-top: 14px;
        }

        .module-box-title {
          font-size: 1rem;
          font-weight: 700;
          color: var(--text-primary);
          margin-bottom: 6px;
        }

        /* Hover slide transition container */
        .module-text-container {
          position: relative;
          height: 48px;
          width: 100%;
          overflow: hidden;
        }

        .hover-placeholder {
          position: absolute;
          inset: 0;
          font-size: 0.78rem;
          color: var(--text-muted);
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          opacity: 0.6;
          display: flex;
          align-items: center;
          transform: translateY(0);
        }

        .module-box:hover .hover-placeholder {
          opacity: 0;
          transform: translateY(-8px);
          pointer-events: none;
        }

        .real-desc {
          position: absolute;
          inset: 0;
          font-size: 0.75rem;
          color: var(--text-secondary);
          line-height: 1.45;
          opacity: 0;
          transform: translateY(10px);
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          pointer-events: none;
        }

        .module-box:hover .real-desc {
          opacity: 1;
          transform: translateY(0);
          pointer-events: auto;
        }

        /* Bottom Row Analytics & Activity */
        .dashboard-overview-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 24px;
        }

        .overview-card {
          padding: 24px !important;
          min-height: 210px;
          display: flex;
          flex-direction: column;
          border-radius: var(--radius-lg);
        }

        .overview-title {
          font-size: 0.9rem;
          font-weight: 700;
          color: var(--text-primary);
          margin-bottom: 16px;
          border-bottom: 1px solid var(--border-color);
          padding-bottom: 8px;
        }

        /* Progress List styling */
        .progress-bars-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
          flex: 1;
          justify-content: center;
        }

        .progress-stat-item {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .progress-stat-meta {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .stat-subject {
          font-size: 0.76rem;
          font-weight: 600;
          color: var(--text-primary);
        }

        .stat-pct {
          font-size: 0.76rem;
          font-weight: 700;
        }

        .progress-bar-track {
          height: 6px;
          background: rgba(255, 255, 255, 0.04);
          border-radius: 100px;
          overflow: hidden;
        }

        .progress-bar-fill {
          height: 100%;
          border-radius: 100px;
          transition: width 0.8s cubic-bezier(0.4, 0, 0.2, 1);
        }

        /* Timeline list styling */
        .history-timeline-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
          flex: 1;
          justify-content: center;
        }

        .history-timeline-item {
          display: flex;
          flex-direction: column;
          gap: 2px;
          padding: 6px 10px;
          background: rgba(255, 255, 255, 0.01);
          border-left: 2px solid var(--secondary);
          border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
        }

        .history-timeline-item:nth-child(even) {
          border-left-color: var(--accent);
        }

        .history-item-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .history-action {
          font-size: 0.75rem;
          font-weight: 600;
          color: var(--text-primary);
        }

        .history-time {
          font-size: 0.65rem;
          color: var(--text-muted);
        }

        .history-item-details {
          font-size: 0.7rem;
          color: var(--text-secondary);
        }

        @media (max-width: 768px) {
          .dashboard-overview-grid {
            grid-template-columns: 1fr;
          }
        }
      `}} />
    </div>
  );
}
