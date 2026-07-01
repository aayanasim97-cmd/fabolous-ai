import React, { useState } from 'react';
import Login from './Login';
import Signup from './Signup';
import { useAuth } from './AuthContext';

export default function AuthModal({ initialMode = 'login', onClose }) {
  const [mode, setMode] = useState(initialMode); // 'login', 'signup', 'forgot'
  const { resetPassword, loading, authError, clearError } = useAuth();
  const [resetEmail, setResetEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);
  const [resetError, setResetError] = useState('');

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    if (!resetEmail) {
      setResetError("Email is required.");
      return;
    }
    setResetError('');
    const result = await resetPassword(resetEmail);
    if (result.success) {
      setResetSent(true);
    } else {
      setResetError("Password reset failed. Please verify email format.");
    }
  };

  const handleSwitchMode = (newMode) => {
    clearError();
    setResetSent(false);
    setResetError('');
    setResetEmail('');
    setMode(newMode);
  };

  return (
    <div className="auth-overlay" onClick={onClose}>
      <div 
        className="auth-card glass-card" 
        onClick={(e) => e.stopPropagation()}
        style={{
          '--neon-glow': mode === 'signup' ? 'var(--accent)' : 'var(--primary)',
          border: '1px solid var(--border-color)'
        }}
      >
        {/* Close Button */}
        <button className="auth-close-btn" onClick={onClose} aria-label="Close modal">✕</button>

        {/* Dynamic Views */}
        {mode === 'login' && (
          <Login 
            onSwitchToSignup={() => handleSwitchMode('signup')}
            onSwitchToForgot={() => handleSwitchMode('forgot')}
            onClose={onClose}
          />
        )}

        {mode === 'signup' && (
          <Signup 
            onSwitchToLogin={() => handleSwitchMode('login')}
            onClose={onClose}
          />
        )}

        {mode === 'forgot' && (
          <div className="auth-card-content">
            <div className="auth-header">
              <h2>Reset Password</h2>
              <p className="auth-subtitle">Enter your account email to receive a secure recovery code.</p>
            </div>

            {resetSent ? (
              <div className="auth-reset-success-pane animated-view">
                <div className="success-icon-wrapper">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2.5">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </div>
                <h3>Recovery Link Dispatched</h3>
                <p>We've sent secure password reset instructions to <strong>{resetEmail}</strong>.</p>
                <button 
                  type="button" 
                  className="btn-primary auth-submit-btn mt-4" 
                  onClick={() => handleSwitchMode('login')}
                >
                  Return to Sign In
                </button>
              </div>
            ) : (
              <form onSubmit={handleResetSubmit} className="auth-form-body">
                {(authError || resetError) && (
                  <div className="auth-global-error">
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <circle cx="12" cy="12" r="10" />
                      <line x1="12" y1="8" x2="12" y2="12" />
                      <line x1="12" y1="16" x2="12.01" y2="16" />
                    </svg>
                    <span>{authError || resetError}</span>
                  </div>
                )}

                <div className={`auth-input-group ${resetError ? 'has-error' : ''}`}>
                  <label htmlFor="reset-email">Email Address</label>
                  <div className="auth-input-wrapper">
                    <span className="auth-input-icon">
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                        <polyline points="22,6 12,13 2,6" />
                      </svg>
                    </span>
                    <input 
                      id="reset-email"
                      type="email" 
                      placeholder="student@school.edu" 
                      value={resetEmail}
                      onChange={(e) => {
                        setResetEmail(e.target.value);
                        setResetError('');
                      }}
                      disabled={loading}
                    />
                  </div>
                </div>

                <button 
                  type="submit" 
                  className="btn-primary auth-submit-btn flex items-center justify-center gap-2"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="auth-spinner"></span>
                      <span>Dispatched...</span>
                    </>
                  ) : (
                    'Send Reset Link'
                  )}
                </button>
              </form>
            )}

            {!resetSent && (
              <div className="auth-switch-footer">
                <button type="button" className="auth-link-btn" onClick={() => handleSwitchMode('login')}>
                  ← Back to Log In
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        /* Overlay Style */
        .auth-overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100vw;
          height: 100vh;
          background: rgba(0, 0, 0, 0.7);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 9999;
          animation: fadeInOverlay 0.2s cubic-bezier(0.4, 0, 0.2, 1) forwards;
        }

        @keyframes fadeInOverlay {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        /* Centered Glassmorphic Auth Card */
        .auth-card {
          width: 440px;
          max-width: 90%;
          position: relative;
          padding: 36px 32px 32px 32px !important;
          animation: scaleInCard 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
          border-radius: var(--radius-xl) !important;
          box-shadow: var(--glass-shadow), 0 0 30px rgba(0, 0, 0, 0.4);
          transition: border-color var(--transition-normal);
        }

        .auth-card:hover {
          border-color: var(--neon-glow) !important;
          box-shadow: var(--glass-shadow), 0 0 25px rgba(0, 0, 0, 0.5), 0 0 15px var(--neon-glow);
        }

        @keyframes scaleInCard {
          from { transform: scale(0.95); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }

        .auth-close-btn {
          position: absolute;
          top: 18px;
          right: 18px;
          background: transparent;
          border: none;
          color: var(--text-muted);
          font-size: 1.15rem;
          cursor: pointer;
          transition: all var(--transition-fast);
          display: flex;
          align-items: center;
          justify-content: center;
          width: 28px;
          height: 28px;
          border-radius: 50%;
        }

        .auth-close-btn:hover {
          color: var(--text-primary);
          background: rgba(255, 255, 255, 0.05);
        }

        /* Header Style */
        .auth-header {
          text-align: center;
          margin-bottom: 24px;
        }

        .auth-header h2 {
          font-size: 1.5rem;
          font-weight: 700;
          color: var(--text-primary);
          margin-bottom: 6px;
        }

        .auth-subtitle {
          font-size: 0.8rem;
          color: var(--text-secondary);
          line-height: 1.45;
        }

        /* Form Structure */
        .auth-form-body {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .auth-input-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .auth-input-group label {
          font-size: 0.76rem;
          font-weight: 600;
          color: var(--text-secondary);
          letter-spacing: -0.01em;
        }

        .auth-label-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .auth-input-wrapper {
          position: relative;
          display: flex;
          align-items: center;
          width: 100%;
        }

        .auth-input-icon {
          position: absolute;
          left: 14px;
          color: var(--text-muted);
          pointer-events: none;
          display: flex;
          align-items: center;
        }

        .auth-input-wrapper input {
          width: 100%;
          padding: 12px 16px 12px 42px !important;
          font-size: 0.88rem;
          background: rgba(255, 255, 255, 0.02) !important;
          border: 1px solid var(--border-color) !important;
          border-radius: var(--radius-md) !important;
          color: var(--text-primary) !important;
          outline: none;
          transition: all var(--transition-normal);
        }

        .auth-input-wrapper input:focus {
          border-color: var(--neon-glow) !important;
          background: rgba(255, 255, 255, 0.04) !important;
          box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.15);
        }

        /* Error States */
        .auth-input-group.has-error .auth-input-wrapper input {
          border-color: #ef4444 !important;
          background: rgba(239, 68, 68, 0.03) !important;
        }

        .auth-input-group.has-error .auth-input-wrapper input:focus {
          box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.15) !important;
        }

        .auth-field-error-msg {
          font-size: 0.72rem;
          color: #ef4444;
          margin-top: 2px;
          font-weight: 500;
        }

        .auth-global-error {
          display: flex;
          align-items: center;
          gap: 8px;
          background: rgba(239, 68, 68, 0.08);
          border: 1px solid rgba(239, 68, 68, 0.2);
          border-radius: var(--radius-md);
          padding: 10px 14px;
          color: #f87171;
          font-size: 0.78rem;
          font-weight: 500;
          margin-bottom: 16px;
        }

        .password-toggle-btn {
          position: absolute;
          right: 14px;
          background: transparent;
          border: none;
          color: var(--text-muted);
          cursor: pointer;
          display: flex;
          align-items: center;
          transition: color var(--transition-fast);
        }

        .password-toggle-btn:hover {
          color: var(--text-primary);
        }

        /* Options layout */
        .auth-options-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 2px;
        }

        /* Custom Checkbox Design */
        .auth-checkbox-container {
          display: flex;
          align-items: center;
          position: relative;
          padding-left: 24px;
          cursor: pointer;
          user-select: none;
        }

        .auth-checkbox-container input {
          position: absolute;
          opacity: 0;
          cursor: pointer;
          height: 0;
          width: 0;
        }

        .checkmark {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          left: 0;
          height: 16px;
          width: 16px;
          background-color: rgba(255, 255, 255, 0.03);
          border: 1px solid var(--border-color);
          border-radius: 4px;
          transition: all var(--transition-fast);
        }

        .auth-checkbox-container:hover input ~ .checkmark {
          border-color: var(--neon-glow);
        }

        .auth-checkbox-container input:checked ~ .checkmark {
          background-color: var(--neon-glow);
          border-color: var(--neon-glow);
        }

        .checkmark:after {
          content: "";
          position: absolute;
          display: none;
        }

        .auth-checkbox-container input:checked ~ .checkmark:after {
          display: block;
        }

        .auth-checkbox-container .checkmark:after {
          left: 5px;
          top: 2px;
          width: 4px;
          height: 8px;
          border: solid white;
          border-width: 0 2px 2px 0;
          transform: rotate(45deg);
        }

        .checkbox-label {
          font-size: 0.78rem;
          color: var(--text-secondary);
        }

        /* Submit Button */
        .auth-submit-btn {
          width: 100%;
          padding: 12px !important;
          font-size: 0.88rem !important;
          margin-top: 6px;
        }

        /* Spinner */
        .auth-spinner {
          width: 16px;
          height: 16px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-radius: 50%;
          border-top-color: #fff;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        /* Password Strength Meter */
        .pw-strength-meter {
          margin-top: 10px;
          padding: 10px 12px;
          background: rgba(255, 255, 255, 0.01);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
        }

        .strength-bar-track {
          height: 4px;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 100px;
          overflow: hidden;
          margin-bottom: 6px;
        }

        .strength-bar-fill {
          height: 100%;
          border-radius: 100px;
          transition: all 0.3s ease;
        }

        .strength-text-row {
          margin-bottom: 8px;
        }

        .strength-label {
          font-size: 0.7rem;
          color: var(--text-secondary);
        }

        .strength-checklist {
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: 4px;
          padding-left: 0;
        }

        .strength-checklist li {
          font-size: 0.68rem;
          color: var(--text-muted);
          display: flex;
          align-items: center;
          gap: 6px;
          transition: color var(--transition-fast);
        }

        .strength-checklist li.checked {
          color: var(--text-primary);
        }

        .strength-checklist li .bullet {
          font-weight: 700;
          color: var(--text-muted);
        }

        .strength-checklist li.checked .bullet {
          color: #10b981;
        }

        /* Google OAuth Button */
        .google-auth-btn {
          width: 100%;
          background: rgba(255, 255, 255, 0.02) !important;
          border: 1px solid var(--border-color) !important;
          border-radius: var(--radius-md) !important;
          color: var(--text-primary) !important;
          padding: 11px !important;
          font-size: 0.85rem !important;
          cursor: pointer;
          transition: all var(--transition-fast) !important;
        }

        .google-auth-btn:hover {
          background: rgba(255, 255, 255, 0.05) !important;
          border-color: rgba(255, 255, 255, 0.15) !important;
        }

        .google-auth-btn svg {
          display: block;
        }

        /* Separator Divider */
        .auth-divider {
          display: flex;
          align-items: center;
          text-align: center;
          margin: 18px 0;
          color: var(--text-muted);
          font-size: 0.72rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .auth-divider::before, .auth-divider::after {
          content: '';
          flex: 1;
          border-bottom: 1px solid var(--border-color);
        }

        .auth-divider::before {
          margin-right: .5em;
        }

        .auth-divider::after {
          margin-left: .5em;
        }

        /* Footer Switcher */
        .auth-switch-footer {
          margin-top: 20px;
          display: flex;
          justify-content: center;
          align-items: center;
          font-size: 0.8rem;
          color: var(--text-secondary);
        }

        .auth-link-btn {
          background: transparent;
          border: none;
          color: var(--primary);
          cursor: pointer;
          font-family: inherit;
          padding: 0;
          transition: color var(--transition-fast);
        }

        .auth-link-btn:hover {
          color: var(--secondary);
          text-decoration: underline;
        }

        .forgot-pw-trigger {
          color: var(--text-muted);
        }

        .forgot-pw-trigger:hover {
          color: var(--primary);
        }

        /* Reset Password Success Window */
        .auth-reset-success-pane {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          padding: 12px 0;
        }

        .success-icon-wrapper {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          background: rgba(16, 185, 129, 0.08);
          border: 1px solid rgba(16, 185, 129, 0.2);
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 16px;
        }

        .auth-reset-success-pane h3 {
          font-size: 1.15rem;
          font-weight: 700;
          color: var(--text-primary);
          margin-bottom: 8px;
        }

        .auth-reset-success-pane p {
          font-size: 0.82rem;
          color: var(--text-secondary);
          line-height: 1.5;
        }

        .gap-2 {
          gap: 8px;
        }
        
        .mt-4 {
          margin-top: 16px;
        }

        .ml-1 {
          margin-left: 4px;
        }
      `}} />
    </div>
  );
}
