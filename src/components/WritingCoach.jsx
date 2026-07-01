import React, { useState } from 'react';
import { analyzeWritingText } from '../mockAI';

export default function WritingCoach() {
  const [draft, setDraft] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!draft.trim() || isLoading) return;

    setIsLoading(true);
    setAnalysis(null);
    try {
      const result = await analyzeWritingText(draft);
      setAnalysis(result);
    } catch (err) {
      setAnalysis({ error: "Failed to analyze writing. Please check your text and try again." });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="writing-coach-view animated-view">
      <div className="writing-coach-layout">
        {/* Editor Area */}
        <div className="editor-pane glass-card">
          <h3>Essay Draft Editor</h3>
          <p className="pane-desc">Paste your essay or writing sample below to receive constructive, style-focused coaching.</p>
          
          <form onSubmit={handleAnalyze} className="editor-form">
            <textarea
              placeholder="Start typing your paper, essay, or creative paragraph here... (Try adding words like 'very important' or 'there is a way' to see style alerts!)"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={15}
            />
            <button type="submit" className="btn-primary analyze-btn" disabled={!draft.trim() || isLoading}>
              {isLoading ? 'Analyzing Draft...' : 'Scan Draft for Suggestions ⚡'}
            </button>
          </form>
        </div>

        {/* Feedback Area */}
        <div className="feedback-pane">
          {isLoading && (
            <div className="glass-card load-container">
              <div className="spinner"></div>
              <p>AI Coach is analyzing word choice, structure, and grammar...</p>
            </div>
          )}

          {!isLoading && !analysis && (
            <div className="glass-card feedback-placeholder">
              <span className="coach-avatar">✍️</span>
              <h4>Coach Feedback Ready</h4>
              <p>Submit your draft to analyze sentence structures, tone, word counts, and readability stats.</p>
            </div>
          )}

          {!isLoading && analysis && analysis.error && (
            <div className="glass-card error-container">
              <p>{analysis.error}</p>
            </div>
          )}

          {!isLoading && analysis && !analysis.error && (
            <div className="feedback-results">
              {/* Metrics Grid */}
              <div className="glass-card metrics-card">
                <h4>Writing Metrics</h4>
                <div className="metrics-grid">
                  <div className="metric-box">
                    <span className="metric-label">Readability</span>
                    <span className="metric-value">{analysis.metrics.readability}</span>
                  </div>
                  <div className="metric-box">
                    <span className="metric-label">Tone Style</span>
                    <span className="metric-value">{analysis.metrics.tone}</span>
                  </div>
                  <div className="metric-box">
                    <span className="metric-label">Clarity</span>
                    <span className="metric-value">{analysis.metrics.clarity}</span>
                  </div>
                  <div className="metric-box">
                    <span className="metric-label">Word Count</span>
                    <span className="metric-value">{analysis.metrics.wordCount} words</span>
                  </div>
                </div>
              </div>

              {/* Suggestions Categories */}
              <div className="suggestions-list">
                {/* Vocabulary Improvements */}
                {analysis.feedback.vocabulary.length > 0 && (
                  <div className="glass-card suggestion-category">
                    <h4 className="category-title vocab-title">Vocabulary Enhancements</h4>
                    <div className="suggestions-container">
                      {analysis.feedback.vocabulary.map((item, i) => (
                        <div key={i} className="suggestion-item">
                          <p className="suggestion-msg">{item.message}</p>
                          {item.original && (
                            <div className="original-citation">
                              <span>Found in:</span> <code className="citation-text">"{item.original}"</code>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Structure Suggestions */}
                {analysis.feedback.structure.length > 0 && (
                  <div className="glass-card suggestion-category">
                    <h4 className="category-title structure-title">Structure & Syntax</h4>
                    <div className="suggestions-container">
                      {analysis.feedback.structure.map((item, i) => (
                        <div key={i} className="suggestion-item">
                          <p className="suggestion-msg">{item.message}</p>
                          {item.original && (
                            <div className="original-citation">
                              <span>Affects:</span> <code className="citation-text">"{item.original}"</code>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Grammar & Mechanics */}
                {analysis.feedback.grammar.length > 0 && (
                  <div className="glass-card suggestion-category">
                    <h4 className="category-title grammar-title">Grammar & Style</h4>
                    <div className="suggestions-container">
                      {analysis.feedback.grammar.map((item, i) => (
                        <div key={i} className="suggestion-item">
                          <p className="suggestion-msg">{item.message}</p>
                          {item.original && (
                            <div className="original-citation">
                              <span>Passive section:</span> <code className="citation-text">"{item.original}"</code>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .writing-coach-layout {
          display: grid;
          grid-template-columns: 1.2fr 1.3fr;
          gap: 24px;
          height: calc(100vh - 160px);
          min-height: 500px;
        }

        .editor-pane {
          display: flex;
          flex-direction: column;
          height: 100%;
        }

        .editor-form {
          display: flex;
          flex-direction: column;
          gap: 16px;
          flex: 1;
        }

        .editor-form textarea {
          flex: 1;
          resize: none;
        }

        .analyze-btn {
          width: 100%;
        }

        .feedback-pane {
          height: 100%;
          overflow-y: auto;
        }

        .feedback-placeholder {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 100%;
          text-align: center;
          color: var(--text-secondary);
          padding: 32px;
          gap: 12px;
        }

        .coach-avatar {
          font-size: 3rem;
        }

        .load-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 100%;
          gap: 16px;
        }

        .feedback-results {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .metrics-card h4 {
          margin-bottom: 16px;
          font-size: 1rem;
          color: var(--text-primary);
        }

        .metrics-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 12px;
        }

        .metric-box {
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          padding: 12px;
          display: flex;
          flex-direction: column;
        }

        .metric-label {
          font-size: 0.72rem;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.05em;
          margin-bottom: 4px;
        }

        .metric-value {
          font-size: 0.9rem;
          font-weight: 700;
          color: var(--text-primary);
        }

        .suggestions-list {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .suggestion-category {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .category-title {
          font-size: 0.95rem;
          font-weight: 700;
        }

        .vocab-title { color: #818cf8; }
        .structure-title { color: #22d3ee; }
        .grammar-title { color: #a78bfa; }

        .suggestions-container {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .suggestion-item {
          background: rgba(255, 255, 255, 0.01);
          border-left: 3px solid var(--primary);
          padding: 12px;
          border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
          font-size: 0.84rem;
        }

        .suggestion-msg {
          color: var(--text-primary);
          line-height: 1.5;
          margin-bottom: 6px;
        }

        .original-citation {
          font-size: 0.75rem;
          color: var(--text-muted);
          display: flex;
          align-items: center;
          gap: 6px;
          flex-wrap: wrap;
        }

        .citation-text {
          background: rgba(255, 255, 255, 0.04);
          color: #f472b6;
          border-radius: 4px;
          padding: 2px 6px;
          font-size: 0.72rem;
          max-width: 100%;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .error-container {
          background: rgba(239, 68, 68, 0.1);
          border: 1px solid rgba(239, 68, 68, 0.2);
          color: #f87171;
          padding: 16px;
        }

        @media (max-width: 900px) {
          .writing-coach-layout {
            grid-template-columns: 1fr;
            height: auto;
          }
          .feedback-pane {
            min-height: 400px;
          }
        }
      `}} />
    </div>
  );
}
