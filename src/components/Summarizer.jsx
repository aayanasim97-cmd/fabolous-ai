import React, { useState, useEffect } from 'react';
import { getSummary } from '../mockAI';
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
      if (!document.getElementById('katex-css')) {
        const link = document.createElement('link');
        link.id = 'katex-css';
        link.rel = 'stylesheet';
        link.href = 'https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.css';
        document.head.appendChild(link);
      }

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

// Helper: parse inline LaTeX math blocks ($A_1 v_1 = A_2 v_2$)
const parseInlineMath = (text) => {
  if (!text) return "";
  const parts = text.split(/(\$[^\$]+\$)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('$') && part.endsWith('$') && part.length > 2) {
      const equation = part.substring(1, part.length - 1);
      return (
        <span key={idx} className="tutor-math-inline" style={{ background: 'rgba(99, 102, 241, 0.05)', color: '#a5b4fc', padding: '2px 6px', borderRadius: '4px', fontSize: '0.95rem', fontWeight: '600', margin: '0 2px', border: '1px solid rgba(99, 102, 241, 0.1)', display: 'inline-block', verticalAlign: 'middle' }}>
          <KatexMath math={equation} block={false} />
        </span>
      );
    }
    return part;
  });
};

// Helper: render lines with markdown tables, headings, and math
const renderFormattedContent = (text) => {
  if (!text) return null;
  const lines = text.split('\n');
  const elements = [];
  
  let currentTable = null; // { headers: [], rows: [] }
  let inList = false;
  let listElements = [];
  let inCode = false;
  let codeLines = [];

  const flushTable = (key) => {
    if (currentTable) {
      elements.push(
        <div key={`table-wrapper-${key}`} className="table-responsive" style={{ overflowX: 'auto', margin: '16px 0' }}>
          <table className="note-table" style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '8px', overflow: 'hidden' }}>
            <thead>
              <tr style={{ background: 'rgba(99, 102, 241, 0.1)', borderBottom: '2px solid rgba(99, 102, 241, 0.25)' }}>
                {currentTable.headers.map((h, idx) => (
                  <th key={idx} style={{ padding: '10px 14px', textAlign: 'left', fontWeight: '600', fontSize: '0.85rem', color: 'var(--text-primary)', borderBottom: '2px solid rgba(255,255,255,0.1)' }}>
                    {parseInlineMath(h)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {currentTable.rows.map((row, rIdx) => (
                <tr key={rIdx} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)', background: rIdx % 2 === 0 ? 'transparent' : 'rgba(255, 255, 255, 0.01)' }}>
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} style={{ padding: '10px 14px', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                      {parseInlineMath(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      currentTable = null;
    }
  };

  const flushList = (key) => {
    if (inList) {
      elements.push(
        <ul key={`list-${key}`} className="tutor-list" style={{ margin: '8px 0 12px 20px', listStyleType: 'square' }}>
          {listElements.map((li, idx) => (
            <li key={idx} style={{ marginBottom: '4px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              {parseInlineMath(li)}
            </li>
          ))}
        </ul>
      );
      listElements = [];
      inList = false;
    }
  };

  const flushCode = (key) => {
    if (inCode) {
      elements.push(
        <pre key={`code-${key}`} className="tutor-code-block" style={{ background: 'rgba(0, 0, 0, 0.4)', padding: '12px', borderRadius: '8px', overflowX: 'auto', margin: '12px 0' }}>
          <code style={{ fontFamily: 'monospace', fontSize: '0.82rem', color: '#a78bfa' }}>{codeLines.join('\n')}</code>
        </pre>
      );
      codeLines = [];
      inCode = false;
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    // Code Block Handling
    if (trimmed.startsWith('```')) {
      if (inCode) {
        flushCode(i);
      } else {
        flushTable(i);
        flushList(i);
        inCode = true;
      }
      continue;
    }
    if (inCode) {
      codeLines.push(line);
      continue;
    }

    // Markdown Table Handling
    if (trimmed.startsWith('|')) {
      flushList(i);
      const cells = line.split('|').map(c => c.trim()).filter((_, idx, arr) => idx > 0 && idx < arr.length - 1);
      
      // Skip alignment rows (e.g. |---|---|)
      if (cells.every(c => c.startsWith('-') || c === '')) {
        continue;
      }

      if (!currentTable) {
        currentTable = { headers: cells, rows: [] };
      } else {
        currentTable.rows.push(cells);
      }
      continue;
    } else {
      flushTable(i);
    }

    // Bullet List Handling
    if (trimmed.startsWith('* ') || trimmed.startsWith('- ') || trimmed.startsWith('• ')) {
      inList = true;
      listElements.push(trimmed.replace(/^[\*\-\•]\s+/, ''));
      continue;
    } else {
      flushList(i);
    }

    if (trimmed === '') {
      continue;
    }

    // Display Math Handling
    if (trimmed.startsWith('$$') && trimmed.endsWith('$$')) {
      const mathEquation = trimmed.substring(2, trimmed.length - 2).trim();
      elements.push(
        <div key={`math-block-${i}`} className="tutor-math-block" style={{ background: 'rgba(99, 102, 241, 0.05)', border: '1px dashed rgba(99, 102, 241, 0.2)', padding: '12px', borderRadius: '8px', textAlign: 'center', margin: '14px 0', color: '#818cf8', fontSize: '1.05rem', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <KatexMath math={mathEquation} block={true} />
        </div>
      );
      continue;
    }

    // Headings Handling
    if (trimmed.startsWith('###') || trimmed.startsWith('####') || (trimmed.startsWith('**') && trimmed.endsWith('**'))) {
      const headerText = trimmed.replace(/^(###|####|\*\*)\s*/, '').replace(/\s*\**$/, '').trim();
      const level = trimmed.startsWith('###') ? 3 : trimmed.startsWith('####') ? 4 : 5;
      const Tag = level === 3 ? 'h3' : level === 4 ? 'h4' : 'h5';
      elements.push(
        <Tag key={`h-${i}`} style={{ marginTop: '16px', marginBottom: '8px', fontWeight: '700', color: 'var(--text-primary)' }}>
          {parseInlineMath(headerText)}
        </Tag>
      );
      continue;
    }

    // Regular Paragraph
    elements.push(
      <p key={`p-${i}`} className="tutor-paragraph" style={{ margin: '0 0 10px 0', fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
        {parseInlineMath(line)}
      </p>
    );
  }

  flushTable(lines.length);
  flushList(lines.length);
  flushCode(lines.length);

  return elements;
};

export default function Summarizer({ importedSummary, clearImportedSummary }) {
  const { user } = useAuth();
  const [text, setText] = useState('');
  const [style, setStyle] = useState('detailed'); // 'detailed', 'bullet', 'terms'
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState(false);
  const [savedNotes, setSavedNotes] = useState([]);

  // Fetch all saved notes for the current user
  const fetchSavedNotes = async () => {
    if (!user) return;
    try {
      const { data, error } = await supabase
        .from('notes')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setSavedNotes(data || []);
    } catch (err) {
      console.warn("Could not load notes from Supabase, loading from localStorage:", err.message);
      const localNotes = JSON.parse(localStorage.getItem('studyforge-saved-notes') || '[]');
      const userNotes = localNotes.filter(n => !n.user_id || n.user_id === user.id);
      setSavedNotes(userNotes);
    }
  };

  useEffect(() => {
    if (user) {
      fetchSavedNotes();
    }
  }, [user]);

  // Explicit backend call to insert/upsert summary note content into Supabase
  const saveNoteToDb = async (noteTitle, noteContent) => {
    if (!user) return;
    const newNote = {
      user_id: user.id,
      title: noteTitle,
      content: noteContent,
      created_at: new Date().toISOString()
    };

    try {
      const { error } = await supabase
        .from('notes')
        .upsert(newNote, { onConflict: 'user_id,title' });

      if (error) throw error;
      console.log("Note saved to Supabase successfully.");
      await fetchSavedNotes();
    } catch (err) {
      console.warn("Failed to save note to Supabase, saving to localStorage:", err.message);
      const localNotes = JSON.parse(localStorage.getItem('studyforge-saved-notes') || '[]');
      const existingIdx = localNotes.findIndex(n => n.user_id === user.id && n.title.toLowerCase() === noteTitle.toLowerCase());

      if (existingIdx >= 0) {
        localNotes[existingIdx] = newNote;
      } else {
        localNotes.unshift(newNote);
      }

      localStorage.setItem('studyforge-saved-notes', JSON.stringify(localNotes));
      const userNotes = localNotes.filter(n => !n.user_id || n.user_id === user.id);
      setSavedNotes(userNotes);
    }
  };

  // Handle imported content from AI Tutor responses
  React.useEffect(() => {
    if (importedSummary && importedSummary.text) {
      const loadImported = async () => {
        setIsLoading(true);
        setResult(null);
        setText(importedSummary.text);
        setStyle('detailed');
        
        // Clear imports immediately so it doesn't trigger again on subsequent renders
        if (clearImportedSummary) {
          clearImportedSummary();
        }

        try {
          const data = await getSummary(importedSummary.text, 'detailed');
          setResult(data);
          if (data && data.summary) {
            const title = importedSummary.question || 'Imported Note';
            saveNoteToDb(title, data.summary);
          }
        } catch (err) {
          setResult({ error: "Failed to generate summary note. Please try again." });
        } finally {
          setIsLoading(false);
        }
      };
      
      loadImported();
    }
  }, [importedSummary, clearImportedSummary]);

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    let content = "";
    if (result) {
      if (result.summary) {
        content = result.summary;
      } else if (result.terms) {
        content = result.terms.map(t => `${t.term}: ${t.definition}`).join('\n');
      }
    }
    
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `StudyForge_Summary_Note_${new Date().toISOString().split('T')[0]}.md`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSummarize = async (e) => {
    e.preventDefault();
    if (!text.trim() || isLoading) return;

    setIsLoading(true);
    setResult(null);
    try {
      const data = await getSummary(text, style);
      setResult(data);
      if (data) {
        const noteTitle = text.split(/\s+/).slice(0, 5).join(' ') || 'Summary Note';
        if (data.summary) {
          saveNoteToDb(noteTitle, data.summary);
        } else if (data.terms) {
          const contentStr = data.terms.map(t => `${t.term}: ${t.definition}`).join('\n');
          saveNoteToDb(noteTitle, contentStr);
        }
      }
    } catch (err) {
      setResult({ error: "Failed to generate summary. Please try again." });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = () => {
    let copyText = '';
    if (result) {
      if (result.summary) {
        copyText = result.summary;
      } else if (result.terms) {
        copyText = result.terms.map(t => `${t.term}: ${t.definition}`).join('\n');
      }
      navigator.clipboard.writeText(copyText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="summarizer-view animated-view">
      <div className="summarizer-layout">
        {/* Input Panel */}
        <div className="input-panel glass-card">
          <h3>Summarizer Input</h3>
          <p className="panel-desc">Paste your lecture notes, textbook chapters, or article text below.</p>
          
          <form onSubmit={handleSummarize} className="summarizer-form">
            <textarea
              placeholder="Paste your text here... (Try pasting something about 'photosynthesis' or 'calculus' for custom responses!)"
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={12}
            />
            
            <div className="summarizer-options">
              <div className="option-group">
                <label>Summary Type</label>
                <div className="radio-buttons">
                  <label className={`radio-label ${style === 'detailed' ? 'active' : ''}`}>
                    <input type="radio" name="style" value="detailed" checked={style === 'detailed'} onChange={() => setStyle('detailed')} />
                    <span>Detailed Guide</span>
                  </label>
                  <label className={`radio-label ${style === 'bullet' ? 'active' : ''}`}>
                    <input type="radio" name="style" value="bullet" checked={style === 'bullet'} onChange={() => setStyle('bullet')} />
                    <span>Key Bullets</span>
                  </label>
                  <label className={`radio-label ${style === 'terms' ? 'active' : ''}`}>
                    <input type="radio" name="style" value="terms" checked={style === 'terms'} onChange={() => setStyle('terms')} />
                    <span>Key Terms</span>
                  </label>
                </div>
              </div>

              <button type="submit" className="btn-primary summarize-btn" disabled={!text.trim() || isLoading}>
                {isLoading ? 'Processing...' : 'Summarize Text ⚡'}
              </button>
            </div>
          </form>
        </div>

        {/* Results Panel */}
        <div className="results-panel glass-card">
          <div className="results-header">
            <h3>Summarized Output</h3>
            {result && !result.error && (
              <div className="summary-actions-row">
                <button onClick={handleDownload} className="btn-secondary copy-btn action-btn-summary" style={{ marginRight: '6px' }}>
                  Download Note 📥
                </button>
                <button onClick={handlePrint} className="btn-secondary copy-btn action-btn-summary" style={{ marginRight: '6px' }}>
                  Print Note 🖨️
                </button>
                <button onClick={handleCopy} className="btn-secondary copy-btn action-btn-summary">
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
            )}
          </div>

          <div className="results-content">
            {isLoading && (
              <div className="summarizer-loading">
                <div className="spinner"></div>
                <p>AI is reading and condensing your text...</p>
              </div>
            )}

            {!isLoading && !result && (
              <div className="results-empty">
                <span className="empty-icon">
                  <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                  </svg>
                </span>
                <p>Your AI-generated summaries, key takeaways, and flashcard terms will appear here.</p>

                {savedNotes.length > 0 && (
                  <div className="saved-notes-dashboard" style={{ marginTop: '24px', width: '100%', maxWidth: '400px', textAlign: 'left' }}>
                    <h5 style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Your Saved Notes:</h5>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '180px', overflowY: 'auto' }}>
                      {savedNotes.map((note) => (
                        <div 
                          key={note.id || note.title}
                          onClick={() => {
                            setResult({ summary: note.content });
                            setText(note.title);
                          }}
                          style={{
                            background: 'rgba(255, 255, 255, 0.02)',
                            border: '1px solid var(--border-color)',
                            padding: '10px 14px',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            fontSize: '0.82rem',
                            color: 'var(--text-secondary)',
                            transition: 'all 0.2s ease',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis'
                          }}
                          className="saved-note-item"
                        >
                          📄 {note.title}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {!isLoading && result && result.error && (
              <div className="results-error">
                <p>{result.error}</p>
              </div>
            )}

            {!isLoading && result && !result.error && (
              <div className="printable-note">
                <div className="note-print-header">
                  <h2>STUDYFORGE AI STUDY NOTE</h2>
                  <p className="note-metadata">Generated by AI Tutor | Topic: {text ? (text.length > 50 ? text.substring(0, 50) + "..." : text) : 'General Study'} | Date: {new Date().toLocaleDateString()}</p>
                  <hr className="note-divider" />
                </div>
                
                {result.summary && (
                  <div className="markdown-summary">
                    {renderFormattedContent(result.summary)}
                  </div>
                )}

                {result.terms && (
                  <div className="terms-list">
                    {result.terms.map((t, i) => (
                      <div key={i} className="term-item">
                        <span className="term-name">{parseInlineMath(t.term)}</span>
                        <p className="term-definition">{parseInlineMath(t.definition)}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .summarizer-layout {
          display: grid;
          grid-template-columns: 1.2fr 1.3fr;
          gap: 24px;
          height: calc(100vh - 160px);
          min-height: 500px;
        }

        .input-panel, .results-panel {
          display: flex;
          flex-direction: column;
          height: 100%;
        }

        .panel-desc {
          font-size: 0.8rem;
          color: var(--text-secondary);
          margin-bottom: 16px;
        }

        .summarizer-form {
          display: flex;
          flex-direction: column;
          gap: 16px;
          flex: 1;
        }

        .summarizer-form textarea {
          flex: 1;
          resize: none;
        }

        .summarizer-options {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .option-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .option-group label {
          font-size: 0.8rem;
          font-weight: 600;
          color: var(--text-secondary);
        }

        .radio-buttons {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 8px;
        }

        .radio-label {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 10px;
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          cursor: pointer;
          font-size: 0.8rem;
          font-weight: 600;
          color: var(--text-secondary);
          transition: all var(--transition-normal);
        }

        .radio-label input {
          display: none;
        }

        .radio-label.active {
          border-color: var(--primary);
          color: var(--text-primary);
          background: var(--primary-glow);
        }

        .summarize-btn {
          width: 100%;
        }

        .results-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-bottom: 16px;
          border-bottom: 1px solid var(--border-color);
        }

        .copy-btn {
          padding: 6px 14px;
          font-size: 0.75rem;
          border-radius: var(--radius-sm);
        }

        .results-content {
          flex: 1;
          overflow-y: auto;
          padding-top: 16px;
        }

        .summarizer-loading {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 100%;
          gap: 16px;
        }

        .spinner {
          width: 40px;
          height: 40px;
          border: 3px solid rgba(255, 255, 255, 0.05);
          border-top-color: var(--primary);
          border-radius: 50%;
          animation: spin 1s infinite linear;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .results-empty {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 100%;
          color: var(--text-muted);
          text-align: center;
          gap: 12px;
          padding: 24px;
        }

        .empty-icon {
          font-size: 3rem;
          opacity: 0.5;
        }

        .results-error {
          color: #ef4444;
          background: rgba(239, 68, 68, 0.1);
          border: 1px solid rgba(239, 68, 68, 0.2);
          padding: 12px;
          border-radius: var(--radius-md);
          font-size: 0.85rem;
        }

        .markdown-summary {
          display: flex;
          flex-direction: column;
          gap: 12px;
          font-size: 0.88rem;
          line-height: 1.6;
        }

        .markdown-summary h3 {
          font-size: 1.15rem;
          margin-top: 12px;
          color: var(--text-primary);
        }

        .markdown-summary h4 {
          font-size: 0.95rem;
          margin-top: 8px;
          color: var(--secondary);
        }

        .markdown-summary li {
          margin-left: 20px;
          color: var(--text-secondary);
        }

        .terms-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .term-item {
          background: rgba(255, 255, 255, 0.01);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          padding: 16px;
        }

        .term-name {
          font-weight: 700;
          color: var(--primary);
          font-size: 0.9rem;
          display: block;
          margin-bottom: 6px;
        }

        .term-definition {
          font-size: 0.82rem;
          color: var(--text-secondary);
          line-height: 1.5;
        }

        @media (max-width: 900px) {
          .summarizer-layout {
            grid-template-columns: 1fr;
            height: auto;
          }
          .results-panel {
            min-height: 400px;
          }
        }

        .summary-actions-row {
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .action-btn-summary {
          font-size: 0.72rem !important;
          padding: 6px 10px !important;
        }

        /* Printable note container */
        .printable-note {
          background: rgba(30, 41, 59, 0.2);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 12px;
          padding: 24px;
          margin-top: 10px;
        }

        .note-print-header {
          border-bottom: 2px solid rgba(255, 255, 255, 0.1);
          padding-bottom: 12px;
          margin-bottom: 20px;
        }

        .note-print-header h2 {
          font-size: 1.2rem;
          font-weight: 700;
          color: var(--primary);
          margin: 0;
          letter-spacing: 0.05em;
        }

        .note-metadata {
          font-size: 0.75rem;
          color: var(--text-secondary);
          margin: 4px 0 0 0;
        }

        /* Specialized CSS Print Media Query */
        @media print {
          /* Hide the entire website's UI chrome */
          body * {
            visibility: hidden;
          }
          /* Expose only the printable note and its children */
          .printable-note, .printable-note * {
            visibility: visible;
          }
          .printable-note {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            background: white !important;
            color: black !important;
            box-shadow: none !important;
            border: none !important;
            padding: 0 !important;
            margin: 0 !important;
          }
          .note-print-header h2 {
            color: black !important;
          }
          .note-metadata {
            color: #444 !important;
          }
          .note-print-header {
            border-bottom: 2px solid black !important;
          }
          /* Hide action buttons during print rendering */
          .results-header button, .summary-actions-row {
            display: none !important;
            visibility: hidden !important;
          }
          /* Ensure legible text on paper */
          .markdown-summary h3, .markdown-summary h4 {
            color: black !important;
          }
          .markdown-summary li, .markdown-summary p {
            color: #222 !important;
          }
          .term-name {
            color: black !important;
          }
          .term-definition {
            color: #222 !important;
          }
        }

        .saved-note-item:hover {
          background: rgba(99, 102, 241, 0.08) !important;
          border-color: rgba(99, 102, 241, 0.25) !important;
          color: var(--text-primary) !important;
          transform: translateY(-1px);
        }
      `}} />
    </div>
  );
}
