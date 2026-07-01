import React from 'react';

export default function LandingPage({ onViewChange }) {
  const coreCapabilities = [
    {
      title: 'Socratic AI Tutoring',
      tagline: 'Conceptual Clarification',
      desc: 'Engage with customized teaching personas designed to guide you through complex academic topics using active dialogue.'
    },
    {
      title: 'Academic Summarizer',
      tagline: 'Information Condensation',
      desc: 'Extract key arguments, core concepts, and structured vocabulary from lengthy research articles, notes, and textbooks.'
    },
    {
      title: 'Active Recall Engine',
      tagline: 'Cognitive Reinforcement',
      desc: 'Build long-term retention using self-generated study decks and interactive quizzes complete with rationale explanations.'
    }
  ];

  const steps = [
    { num: '01', title: 'Context Ingestion', desc: 'Paste lecture transcripts, reference documentation, or text drafts into your preferred study tool.' },
    { num: '02', title: 'Algorithmic Optimization', desc: 'Let the AI model extract summaries, generate flashcards, or audit draft structures based on your input.' },
    { num: '03', title: 'Self-Directed Assessment', desc: 'Interact with chatbots, take practice quizzes, and run focus blocks to reinforce comprehension.' }
  ];

  return (
    <div className="landing-container animated-view">
      {/* Top Navbar */}
      <header className="landing-navbar">
        <div className="navbar-logo">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
          </svg>
          <span>StudyForge AI</span>
        </div>
        <div className="navbar-auth">
          <button className="btn-secondary auth-btn" onClick={() => onViewChange('login')}>
            Log In
          </button>
          <button className="btn-primary auth-btn" onClick={() => onViewChange('signup')}>
            Sign Up
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="hero-section">
        <span className="hero-pill">Academic Year 2026</span>
        <h1 className="hero-title">
          The Intelligent Workspace for <span className="gradient-text">Academic Excellence</span>
        </h1>
        <p className="hero-subtitle">
          Accelerate comprehension, reinforce cognitive retention, and refine academic writing. 
          StudyForge AI combines Socratic tutoring, smart notes summarizers, and structured active recall into a unified, minimal environment.
        </p>
        <div className="hero-actions">
          <button onClick={() => onViewChange('signup')} className="btn-primary">
            Get Started
          </button>
          <a href="#features-anchor" className="btn-secondary">
            Explore Capabilities
          </a>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="stats-bar glass-card">
        <div className="stat-item">
          <span className="stat-num">50,000+</span>
          <span className="stat-label">Active Students</span>
        </div>
        <div className="stat-divider"></div>
        <div className="stat-item">
          <span className="stat-num">1.2M+</span>
          <span className="stat-label">Questions Solved</span>
        </div>
        <div className="stat-divider"></div>
        <div className="stat-item">
          <span className="stat-num">450K+</span>
          <span className="stat-label">Summaries Generated</span>
        </div>
        <div className="stat-divider"></div>
        <div className="stat-item">
          <span className="stat-num">98.2%</span>
          <span className="stat-label">Improvement Rate</span>
        </div>
      </section>

      {/* Core System Vision / About */}
      <section className="about-block glass-card">
        <div className="about-grid">
          <div>
            <span className="section-label">Vision</span>
            <h3>Empowering analytical and critical thought.</h3>
          </div>
          <div>
            <p>
              StudyForge AI is built specifically for school, college, and university students seeking high-performance learning. 
              We avoid passive content consumption, encouraging active dialogue, structured self-assessment, and focused time management blocks.
            </p>
          </div>
        </div>
      </section>

      {/* Features Overview */}
      <section id="features-anchor" className="features-section">
        <div className="section-header">
          <span className="section-label">Capabilities</span>
          <h2>Integrated Academic Tools</h2>
          <p>Access structured, focused AI utilities in a unified workspace layout.</p>
        </div>

        <div className="capabilities-grid">
          {coreCapabilities.map((feat, idx) => (
            <div key={idx} className="capability-card glass-card">
              <span className="capability-tag">{feat.tagline}</span>
              <h3>{feat.title}</h3>
              <p>{feat.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Workflow Section */}
      <section className="workflow-section">
        <div className="section-header">
          <span className="section-label">Workflow</span>
          <h2>Smarter Study Pipelines</h2>
          <p>A systematic three-step approach to master any course syllabus.</p>
        </div>

        <div className="workflow-steps">
          {steps.map((step, idx) => (
            <div key={idx} className="workflow-step-card glass-card">
              <div className="step-header">
                <span className="step-num">{step.num}</span>
                <h4>{step.title}</h4>
              </div>
              <p>{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Academic Integrity Section */}
      <section className="integrity-section glass-card">
        <div className="integrity-icon">🛡️</div>
        <div className="integrity-body">
          <h4>Academic Integrity Policy</h4>
          <p>
            StudyForge AI operates as a Socratic tutoring companion and syntax auditor. We design tools to support conceptual 
            comprehension, vocabulary enhancement, and structural editing, discouraging plagiarism or the copying of completed essay papers.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <p>© 2026 StudyForge AI. All rights reserved. Designed for university and college student environments.</p>
      </footer>



      <style dangerouslySetInnerHTML={{ __html: `
        .landing-container {
          display: flex;
          flex-direction: column;
          gap: 72px;
          max-width: 1000px;
          margin: 0 auto;
          padding: 0 24px 48px 24px;
          min-height: 100vh;
        }

        .landing-navbar {
          height: 80px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid var(--border-color);
        }

        .navbar-logo {
          display: flex;
          align-items: center;
          gap: 12px;
          font-weight: 700;
          font-size: 1.15rem;
          background: linear-gradient(135deg, var(--primary), var(--accent));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .navbar-logo svg {
          color: var(--primary);
          -webkit-text-fill-color: initial;
        }

        .navbar-auth {
          display: flex;
          gap: 12px;
        }

        .auth-btn {
          padding: 8px 16px !important;
          font-size: 0.82rem !important;
          border-radius: var(--radius-md) !important;
        }

        /* Hero styling */
        .hero-section {
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 20px;
          padding: 40px 0 20px 0;
        }

        .hero-pill {
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid var(--border-color);
          color: var(--text-secondary);
          font-size: 0.72rem;
          font-weight: 600;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          padding: 6px 14px;
          border-radius: 100px;
        }

        .hero-title {
          font-size: 2.8rem;
          font-weight: 800;
          line-height: 1.15;
          letter-spacing: -0.03em;
          color: var(--text-primary);
          max-width: 800px;
        }

        .gradient-text {
          background: linear-gradient(135deg, var(--primary), var(--secondary));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .hero-subtitle {
          font-size: 1rem;
          color: var(--text-secondary);
          line-height: 1.6;
          max-width: 750px;
        }

        .hero-actions {
          display: flex;
          gap: 16px;
          margin-top: 12px;
        }

        /* Stats Bar */
        .stats-bar {
          display: flex;
          justify-content: space-around;
          align-items: center;
          padding: 24px !important;
          background: rgba(255, 255, 255, 0.01);
          border-color: var(--border-color);
        }

        .stat-item {
          display: flex;
          flex-direction: column;
          gap: 6px;
          flex: 1;
        }

        .stat-num {
          font-size: 2.2rem;
          font-weight: 800;
          line-height: 1.1;
          color: var(--text-primary);
          background: linear-gradient(135deg, var(--primary), var(--secondary));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .stat-label {
          font-size: 0.7rem;
          font-weight: 600;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.08em;
        }

        .stat-divider {
          width: 1px;
          height: 44px;
          background: var(--border-color);
        }

        /* Section Labels */
        .section-label {
          font-size: 0.72rem;
          font-weight: 700;
          color: var(--primary);
          text-transform: uppercase;
          letter-spacing: 0.1em;
          display: block;
          margin-bottom: 8px;
        }

        .section-header {
          text-align: center;
          margin-bottom: 36px;
        }

        .section-header h2 {
          font-size: 1.8rem;
          color: var(--text-primary);
          margin-bottom: 8px;
        }

        .section-header p {
          font-size: 0.88rem;
          color: var(--text-secondary);
        }

        /* About Block */
        .about-block {
          padding: 32px 40px !important;
        }

        .about-grid {
          display: grid;
          grid-template-columns: 1fr 1.5fr;
          gap: 32px;
          align-items: center;
        }

        .about-grid h3 {
          font-size: 1.4rem;
          color: var(--text-primary);
          line-height: 1.3;
        }

        .about-grid p {
          font-size: 0.9rem;
          color: var(--text-secondary);
          line-height: 1.7;
        }

        /* Capabilities Grid */
        .capabilities-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 24px;
        }

        .capability-card {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          padding: 28px !important;
        }

        .capability-tag {
          font-size: 0.65rem;
          font-weight: 600;
          color: var(--primary);
          text-transform: uppercase;
          letter-spacing: 0.05em;
          margin-bottom: 12px;
        }

        .capability-card h3 {
          font-size: 1.05rem;
          color: var(--text-primary);
          margin-bottom: 8px;
        }

        .capability-card p {
          font-size: 0.8rem;
          color: var(--text-secondary);
          line-height: 1.6;
        }

        /* Workflow Step cards */
        .workflow-steps {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 24px;
        }

        .workflow-step-card {
          padding: 28px !important;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .step-header {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .step-num {
          font-size: 1.8rem;
          font-weight: 800;
          color: rgba(99, 102, 241, 0.2);
          line-height: 1;
          font-variant-numeric: tabular-nums;
        }

        .workflow-step-card h4 {
          font-size: 0.95rem;
          color: var(--text-primary);
        }

        .workflow-step-card p {
          font-size: 0.78rem;
          color: var(--text-secondary);
          line-height: 1.6;
        }

        /* Integrity section */
        .integrity-section {
          display: flex;
          align-items: center;
          gap: 20px;
          padding: 20px 24px !important;
          border-color: rgba(99, 102, 241, 0.15) !important;
          background: linear-gradient(135deg, rgba(99, 102, 241, 0.05) 0%, transparent 100%);
        }

        .integrity-icon {
          font-size: 1.6rem;
        }

        .integrity-body h4 {
          font-size: 0.9rem;
          color: var(--text-primary);
          margin-bottom: 2px;
        }

        .integrity-body p {
          font-size: 0.75rem;
          color: var(--text-secondary);
          line-height: 1.5;
        }

        /* Footer */
        .landing-footer {
          border-top: 1px solid var(--border-color);
          padding-top: 24px;
          text-align: center;
        }

        .landing-footer p {
          font-size: 0.72rem;
          color: var(--text-muted);
        }

        /* Auth Modals styling */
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
          animation: fadeInOverlay 0.15s forwards;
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
          animation: scaleInCard 0.25s forwards;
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

        @media (max-width: 900px) {
          .landing-container {
            gap: 48px;
          }
          .about-grid {
            grid-template-columns: 1fr;
            gap: 16px;
          }
          .workflow-steps {
            grid-template-columns: 1fr;
          }
          .hero-title {
            font-size: 2.2rem;
          }
          .stats-bar {
            flex-direction: column;
            gap: 24px;
            padding: 32px !important;
          }
          .stat-divider {
            width: 60%;
            height: 1px;
          }
        }
      `}} />
    </div>
  );
}
