import React, { useState, useEffect } from 'react';
import { getFlashcards, getQuiz, splitAnswerIntoFlashcards, enhanceFlashcardsWithAI } from '../mockAI';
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

export default function FlashcardQuiz({ importedFlashcards, clearImportedFlashcards }) {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('flashcards'); // 'flashcards', 'quiz'
  const [topic, setTopic] = useState('photosynthesis');
  const [isLoading, setIsLoading] = useState(false);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [savedDecks, setSavedDecks] = useState([]);
  
  // Flashcard States
  const [cards, setCards] = useState([
    { front: "Reactants of Photosynthesis", back: "Carbon Dioxide (CO2) + Water (H2O) + Light" },
    { front: "Products of Photosynthesis", back: "Glucose (C6H12O6) + Oxygen (O2)" },
    { front: "Light-Dependent Location", back: "Thylakoid membrane of the chloroplast" },
    { front: "Light-Independent Location", back: "Stroma of the chloroplast" }
  ]);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [masteredCount, setMasteredCount] = useState(0);

  // Fetch all saved decks for the current user
  const fetchSavedDecks = async () => {
    if (!user) return;
    try {
      const { data, error } = await supabase
        .from('flashcards')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setSavedDecks(data || []);
    } catch (err) {
      console.warn("Could not load flashcards from Supabase, loading from localStorage:", err.message);
      const localDecks = JSON.parse(localStorage.getItem('studyforge-saved-flashcards') || '[]');
      const userDecks = localDecks.filter(d => !d.user_id || d.user_id === user.id);
      setSavedDecks(userDecks);
    }
  };

  // Sync saved decks on user mount or change
  useEffect(() => {
    if (user) {
      fetchSavedDecks();
    }
  }, [user]);

  // Explicit backend call to insert/upsert flashcard content into Supabase
  const saveDeckToDb = async (topicName, cardsList) => {
    if (!user) return;
    const newDeck = {
      user_id: user.id,
      topic: topicName,
      cards: cardsList,
      created_at: new Date().toISOString()
    };
    
    try {
      const { error } = await supabase
        .from('flashcards')
        .upsert(newDeck, { onConflict: 'user_id,topic' });

      if (error) throw error;
      console.log("Deck saved to Supabase successfully.");
      await fetchSavedDecks();
    } catch (err) {
      console.warn("Failed to save deck to Supabase, saving to localStorage:", err.message);
      const localDecks = JSON.parse(localStorage.getItem('studyforge-saved-flashcards') || '[]');
      const existingIdx = localDecks.findIndex(d => d.user_id === user.id && d.topic.toLowerCase() === topicName.toLowerCase());
      
      if (existingIdx >= 0) {
        localDecks[existingIdx] = newDeck;
      } else {
        localDecks.unshift(newDeck);
      }
      
      localStorage.setItem('studyforge-saved-flashcards', JSON.stringify(localDecks));
      const userDecks = localDecks.filter(d => !d.user_id || d.user_id === user.id);
      setSavedDecks(userDecks);
    }
  };

  // Handle imported content from AI Tutor responses
  React.useEffect(() => {
    if (importedFlashcards && importedFlashcards.text) {
      const loadImported = async () => {
        // 1. Instant load using first-class offline sentence splitter
        setActiveTab('flashcards');
        const questionTopic = importedFlashcards.question || 'Imported Study Deck';
        setTopic(questionTopic);
        
        const offlineCards = splitAnswerIntoFlashcards(importedFlashcards.text, importedFlashcards.question);
        setCards(offlineCards);
        setCurrentCardIndex(0);
        setMasteredCount(0);
        setIsFlipped(false);
        saveDeckToDb(questionTopic, offlineCards);
        
        // Clear imports immediately so it doesn't trigger again on subsequent renders
        if (clearImportedFlashcards) {
          clearImportedFlashcards();
        }

        // 2. Perform background optimization/enhancement if API is active
        setIsEnhancing(true);
        try {
          const enhanced = await enhanceFlashcardsWithAI(offlineCards, importedFlashcards.text);
          if (enhanced && enhanced.length > 0) {
            setCards(enhanced);
            saveDeckToDb(questionTopic, enhanced);
          }
        } catch (err) {
          console.error("Background layout optimization failed, keeping offline split:", err);
        } finally {
          setIsEnhancing(false);
        }
      };
      
      loadImported();
    }
  }, [importedFlashcards, clearImportedFlashcards]);

  // Quiz States
  const [quizQuestions, setQuizQuestions] = useState([
    {
      question: "Which pigment absorbs light energy during photosynthesis?",
      options: ["Carotenoid", "Chlorophyll", "Anthocyanin", "Hemoglobin"],
      answer: "Chlorophyll",
      explanation: "Chlorophyll is the primary green pigment in plants that absorbs blue and red wavelengths of light for energy conversion."
    },
    {
      question: "Where do the light-independent reactions (Calvin Cycle) take place?",
      options: ["Thylakoid Membrane", "Mitochondria", "Stroma", "Cytoplasm"],
      answer: "Stroma",
      explanation: "While light-dependent reactions happen in the thylakoids, the carbon-fixing Calvin Cycle occurs in the fluid-filled stroma."
    }
  ]);
  const [selectedAnswers, setSelectedAnswers] = useState({}); // { questionIndex: optionText }
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState(0);

  // Handlers
  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!topic.trim() || isLoading) return;

    setIsLoading(true);
    setIsFlipped(false);
    setSelectedAnswers({});
    setQuizSubmitted(false);
    
    try {
      if (activeTab === 'flashcards') {
        const data = await getFlashcards(topic);
        setCards(data);
        setCurrentCardIndex(0);
        setMasteredCount(0);
        saveDeckToDb(topic, data);
      } else {
        const data = await getQuiz(topic);
        setQuizQuestions(data);
        setQuizScore(0);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleNextCard = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentCardIndex((prev) => (prev + 1) % cards.length);
    }, 150);
  };

  const handlePrevCard = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentCardIndex((prev) => (prev - 1 + cards.length) % cards.length);
    }, 150);
  };

  const handleMarkMastered = () => {
    setMasteredCount(prev => prev + 1);
    handleNextCard();
  };

  const handleSelectOption = (qIdx, opt) => {
    if (quizSubmitted) return;
    setSelectedAnswers(prev => ({ ...prev, [qIdx]: opt }));
  };

  const handleSubmitQuiz = () => {
    let score = 0;
    quizQuestions.forEach((q, i) => {
      if (selectedAnswers[i] === q.answer) {
        score++;
      }
    });
    setQuizScore(score);
    setQuizSubmitted(true);
  };

  const handleRetryQuiz = () => {
    setSelectedAnswers({});
    setQuizSubmitted(false);
    setQuizScore(0);
  };

  return (
    <div className="flash-quiz-view animated-view">
      <div className="flash-quiz-header glass-card">
        {/* Switch View Tabs */}
        <div className="tabs">
          <button className={`tab-btn ${activeTab === 'flashcards' ? 'active' : ''}`} onClick={() => setActiveTab('flashcards')}>
            Study Decks
          </button>
          <button className={`tab-btn ${activeTab === 'quiz' ? 'active' : ''}`} onClick={() => setActiveTab('quiz')}>
            Practice Quizzes
          </button>
        </div>

        {/* Generate AI Study Set & Saved Decks Selector */}
        <div className="generator-and-selector-row" style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap', flex: 1, justifyContent: 'flex-end' }}>
          <form onSubmit={handleGenerate} className="generator-form" style={{ margin: 0, width: 'auto', flex: 1, maxWidth: '400px' }}>
            <input
              type="text"
              placeholder="Enter study topic (e.g. 'Photosynthesis', 'Calculus')"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
            />
            <button type="submit" className="btn-primary" disabled={isLoading || !topic.trim()}>
              {isLoading ? 'Generating...' : 'Generate Set'}
            </button>
          </form>

          {savedDecks.length > 0 && (
            <div className="saved-decks-selector-wrapper" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Saved:</span>
              <select 
                onChange={(e) => {
                  const selectedTopic = e.target.value;
                  if (selectedTopic) {
                    const deck = savedDecks.find(d => d.topic === selectedTopic);
                    if (deck) {
                      setCards(deck.cards);
                      setTopic(deck.topic);
                      setCurrentCardIndex(0);
                      setMasteredCount(0);
                      setIsFlipped(false);
                    }
                  }
                }}
                value={topic}
                style={{
                  background: 'rgba(0, 0, 0, 0.25)',
                  border: '1px solid var(--border-color)',
                  color: 'var(--text-primary)',
                  fontSize: '0.82rem',
                  padding: '10px 14px',
                  borderRadius: 'var(--radius-md)',
                  outline: 'none',
                  cursor: 'pointer',
                  maxWidth: '180px',
                  transition: 'all 0.2s ease'
                }}
              >
                <option value="">-- Load Saved Decks --</option>
                {savedDecks.map(deck => (
                  <option key={deck.id || deck.topic} value={deck.topic}>{deck.topic}</option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      <div className="flash-quiz-body">
        {isLoading ? (
          <div className="glass-card load-container">
            <div className="spinner"></div>
            <p>AI is assembling your study set...</p>
          </div>
        ) : activeTab === 'flashcards' ? (
          /* FLASHCARDS WORKSPACE */
          <div className="flashcard-workspace">
            {cards.length > 0 ? (
              <div className="card-container">
                <div className="mastery-tracker">
                  <span>Progress: {currentCardIndex + 1} / {cards.length}</span>
                  {isEnhancing && <span className="enhancing-indicator">✨ Optimizing layout...</span>}
                  <span>Mastered: {masteredCount} / {cards.length}</span>
                </div>

                <div className={`flip-card ${isFlipped ? 'flipped' : ''}`} onClick={() => setIsFlipped(!isFlipped)}>
                  <div className="flip-card-inner">
                    <div className="flip-card-front glass-card">
                      <span className="card-tag">Question / Term</span>
                      <div className="card-text card-front-content" style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                        {renderFormattedContent(cards[currentCardIndex]?.front)}
                      </div>
                      <span className="flip-hint">Click card to reveal answer</span>
                    </div>
                    <div className="flip-card-back glass-card">
                      <span className="card-tag">Answer / Explanation</span>
                      <div className="card-text card-back-content" style={{ width: '100%', height: '80%', overflowY: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                        {renderFormattedContent(cards[currentCardIndex]?.back)}
                      </div>
                      <span className="flip-hint">Click card to see question</span>
                    </div>
                  </div>
                </div>

                <div className="card-actions">
                  <button className="btn-secondary" onClick={handlePrevCard}>Previous</button>
                  
                  <div className="mastery-actions">
                    <button className="btn-secondary studying-btn" onClick={handleNextCard}>Review Again</button>
                    <button className="btn-primary mastered-btn" onClick={handleMarkMastered}>Mastered</button>
                  </div>
                  
                  <button className="btn-secondary" onClick={handleNextCard}>Next</button>
                </div>
              </div>
            ) : (
              <div className="glass-card empty-state">
                <p>No cards available. Try generating some above!</p>
              </div>
            )}
          </div>
        ) : (
          /* QUIZ WORKSPACE */
          <div className="quiz-workspace glass-card">
            {quizQuestions.length > 0 ? (
              <div className="quiz-container">
                {quizSubmitted && (
                  <div className="quiz-result-banner">
                    <h3>Quiz Completed!</h3>
                    <p className="score-desc">You scored <strong>{quizScore}</strong> out of <strong>{quizQuestions.length}</strong> ({Math.round((quizScore / quizQuestions.length) * 100)}%)</p>
                    <button onClick={handleRetryQuiz} className="btn-secondary">Retry Quiz</button>
                  </div>
                )}

                <div className="questions-list">
                  {quizQuestions.map((q, qIdx) => {
                    const isCorrect = selectedAnswers[qIdx] === q.answer;
                    return (
                      <div key={qIdx} className={`quiz-item ${quizSubmitted ? (isCorrect ? 'correct-style' : 'incorrect-style') : ''}`}>
                        <h4>{qIdx + 1}. {parseInlineMath(q.question)}</h4>
                        
                        <div className="quiz-options">
                          {q.options.map((opt, oIdx) => {
                            const isSelected = selectedAnswers[qIdx] === opt;
                            const isAnswer = opt === q.answer;
                            let optClass = '';
                            if (isSelected) optClass = 'selected';
                            if (quizSubmitted) {
                              if (isAnswer) optClass = 'correct-answer';
                              else if (isSelected && !isAnswer) optClass = 'incorrect-answer';
                            }
                            return (
                              <button
                                key={oIdx}
                                type="button"
                                className={`option-btn ${optClass}`}
                                onClick={() => handleSelectOption(qIdx, opt)}
                                disabled={quizSubmitted}
                              >
                                {parseInlineMath(opt)}
                              </button>
                            );
                          })}
                        </div>

                        {quizSubmitted && (
                          <div className="explanation-panel">
                            <span className="explanation-badge">{isCorrect ? 'Correct' : 'Incorrect'}</span>
                            <p>{parseInlineMath(q.explanation)}</p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {!quizSubmitted && (
                  <button
                    onClick={handleSubmitQuiz}
                    className="btn-primary submit-quiz-btn"
                    disabled={Object.keys(selectedAnswers).length < quizQuestions.length}
                  >
                    Submit Quiz Answers 📋
                  </button>
                )}
              </div>
            ) : (
              <div className="empty-state">
                <p>No questions generated. Try searching a topic above!</p>
              </div>
            )}
          </div>
        )}
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .flash-quiz-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 24px;
          gap: 16px;
        }

        .tabs {
          display: flex;
          gap: 8px;
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid var(--border-color);
          padding: 6px;
          border-radius: var(--radius-md);
        }

        .tab-btn {
          background: transparent;
          color: var(--text-secondary);
          border: none;
          padding: 8px 16px;
          font-size: 0.85rem;
          font-weight: 600;
          border-radius: var(--radius-sm);
          transition: all var(--transition-normal);
        }

        .tab-btn:hover {
          color: var(--text-primary);
        }

        .tab-btn.active {
          background: var(--primary);
          color: white;
          box-shadow: 0 4px 10px rgba(99, 102, 241, 0.3);
        }

        .generator-form {
          display: flex;
          align-items: center;
          gap: 12px;
          flex: 1;
          max-width: 500px;
        }

        .load-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 350px;
          gap: 16px;
        }

        /* Flashcard flip mechanism */
        .card-container {
          max-width: 600px;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .mastery-tracker {
          display: flex;
          justify-content: space-between;
          font-size: 0.82rem;
          color: var(--text-secondary);
          padding: 0 8px;
        }

        .flip-card {
          background-color: transparent;
          height: 300px;
          perspective: 1000px;
          cursor: pointer;
        }

        .flip-card-inner {
          position: relative;
          width: 100%;
          height: 100%;
          text-align: center;
          transition: transform 0.5s cubic-bezier(0.4, 0, 0.2, 1);
          transform-style: preserve-3d;
        }

        .flip-card.flipped .flip-card-inner {
          transform: rotateY(180deg);
        }

        .flip-card-front, .flip-card-back {
          position: absolute;
          width: 100%;
          height: 100%;
          -webkit-backface-visibility: hidden;
          backface-visibility: hidden;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          padding: 32px;
        }

        .flip-card-back {
          transform: rotateY(180deg);
          border-color: var(--secondary);
        }

        .card-tag {
          font-size: 0.65rem;
          font-weight: 700;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.05em;
          margin-bottom: 24px;
        }

        .card-text {
          font-size: 1.35rem;
          color: var(--text-primary);
          line-height: 1.5;
          margin-bottom: 24px;
        }

        .flip-card-back .card-text {
          font-size: 1.05rem;
          color: var(--text-secondary);
        }

        .flip-hint {
          font-size: 0.72rem;
          color: var(--text-muted);
        }

        .card-actions {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
        }

        .mastery-actions {
          display: flex;
          gap: 12px;
        }

        .studying-btn {
          border-color: rgba(239, 68, 68, 0.2);
          color: #f87171;
        }
        .studying-btn:hover {
          background: rgba(239, 68, 68, 0.1);
          border-color: rgba(239, 68, 68, 0.4);
        }

        .mastered-btn {
          background: linear-gradient(135deg, #10b981, #059669);
          box-shadow: 0 4px 10px rgba(16, 185, 129, 0.2);
        }
        .mastered-btn:hover {
          box-shadow: 0 6px 16px rgba(16, 185, 129, 0.4);
        }

        /* Quiz styling */
        .quiz-container {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .quiz-result-banner {
          background: linear-gradient(135deg, rgba(6, 182, 212, 0.1) 0%, rgba(99, 102, 241, 0.05) 100%);
          border: 1px solid rgba(6, 182, 212, 0.2);
          border-radius: var(--radius-md);
          padding: 24px;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
        }

        .quiz-result-banner h3 {
          font-size: 1.3rem;
          color: var(--secondary);
        }

        .score-desc {
          font-size: 0.95rem;
          color: var(--text-primary);
        }

        .questions-list {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .quiz-item {
          background: rgba(255, 255, 255, 0.01);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          padding: 20px;
          transition: all var(--transition-normal);
        }

        .quiz-item h4 {
          font-size: 0.95rem;
          margin-bottom: 16px;
          color: var(--text-primary);
        }

        .quiz-options {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }

        .option-btn {
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          color: var(--text-secondary);
          padding: 12px 16px;
          font-size: 0.85rem;
          text-align: left;
          transition: all var(--transition-fast);
        }

        .option-btn:hover:not(:disabled) {
          background: rgba(255, 255, 255, 0.06);
          border-color: rgba(255, 255, 255, 0.2);
          color: var(--text-primary);
        }

        .option-btn.selected {
          border-color: var(--primary);
          background: rgba(99, 102, 241, 0.1);
          color: var(--text-primary);
          font-weight: 600;
        }

        /* Submitted styling */
        .option-btn.correct-answer {
          background: rgba(16, 185, 129, 0.1) !important;
          border-color: #10b981 !important;
          color: #10b981 !important;
          font-weight: 600;
        }

        .option-btn.incorrect-answer {
          background: rgba(239, 68, 68, 0.1) !important;
          border-color: #ef4444 !important;
          color: #f87171 !important;
          text-decoration: line-through;
        }

        .explanation-panel {
          margin-top: 16px;
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-sm);
          padding: 14px;
        }

        .explanation-badge {
          display: inline-block;
          font-size: 0.7rem;
          font-weight: 700;
          padding: 2px 8px;
          border-radius: 4px;
          margin-bottom: 6px;
          text-transform: uppercase;
        }

        .correct-style {
          border-color: rgba(16, 185, 129, 0.2);
        }
        .correct-style .explanation-badge {
          background: rgba(16, 185, 129, 0.15);
          color: #10b981;
        }

        .incorrect-style {
          border-color: rgba(239, 68, 68, 0.2);
        }
        .incorrect-style .explanation-badge {
          background: rgba(239, 68, 68, 0.15);
          color: #f87171;
        }

        .submit-quiz-btn {
          align-self: center;
          padding: 12px 32px;
        }

        .empty-state {
          text-align: center;
          color: var(--text-muted);
          padding: 40px;
        }

        @media (max-width: 768px) {
          .flash-quiz-header {
            flex-direction: column;
            align-items: stretch;
          }
          .generator-form {
            max-width: 100%;
          }
          .quiz-options {
            grid-template-columns: 1fr;
          }
          .card-actions {
            flex-direction: column;
            gap: 12px;
          }
          .mastery-actions {
            width: 100%;
            justify-content: space-between;
          }
        }

        .enhancing-indicator {
          color: #a78bfa;
          font-weight: 600;
          animation: pulse 1.5s infinite ease-in-out;
          font-size: 0.8rem;
          display: flex;
          align-items: center;
          gap: 4px;
        }

        @keyframes pulse {
          0%, 100% { opacity: 0.6; }
          50% { opacity: 1; }
        }
      `}} />
    </div>
  );
}
