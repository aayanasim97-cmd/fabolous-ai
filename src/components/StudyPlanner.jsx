import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '../supabaseClient';

export default function StudyPlanner() {
  // Pomodoro Timer States
  const [timerMode, setTimerMode] = useState('work'); // 'work', 'shortBreak', 'longBreak'
  const [timeLeft, setTimeLeft] = useState(() => (Number(localStorage.getItem('studyforge-focus-time')) || 25) * 60);
  const [isRunning, setIsRunning] = useState(false);
  const timerRef = useRef(null);

  // Helper to sync study logs with Supabase Database
  const logSessionToSupabase = async (mode, durationMinutes) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const { data, error } = await supabase
        .from('study_logs')
        .insert({
          user_id: session.user.id,
          subject: mode === 'work' ? 'Pomodoro Focus Session' : 'Pomodoro Break',
          duration_minutes: durationMinutes,
        });

      if (error) throw error;
      console.log("Logged session successfully to Supabase:", data);
    } catch (err) {
      console.warn("Failed to sync study session log to Supabase:", err.message);
    }
  };

  // Tab State for Right Panel Organizer
  const [activeTab, setActiveTab] = useState('checklist'); // 'checklist', 'progress', 'logs'
  
  // Task Checklist States
  const [tasks, setTasks] = useState([
    { id: 1, text: 'Review Calculus Derivatives assignment', completed: false, pomos: 2 },
    { id: 2, text: 'Read Bio Photosynthesis Summary', completed: true, pomos: 1 },
    { id: 3, text: 'Outline History Term Paper draft', completed: false, pomos: 3 },
  ]);
  const [newTaskText, setNewTaskText] = useState('');
  const [newTaskPomos, setNewTaskPomos] = useState(1);

  // Time settings map (in seconds) loaded dynamically from Settings
  const modeSettings = {
    work: (Number(localStorage.getItem('studyforge-focus-time')) || 25) * 60,
    shortBreak: (Number(localStorage.getItem('studyforge-short-break')) || 5) * 60,
    longBreak: (Number(localStorage.getItem('studyforge-long-break')) || 10) * 60,
  };

  // Sync settings dynamically when saved
  useEffect(() => {
    const handleSettingsUpdate = () => {
      if (!isRunning) {
        const updatedWork = (Number(localStorage.getItem('studyforge-focus-time')) || 25) * 60;
        setTimeLeft(updatedWork);
        setTimerMode('work');
      }
    };
    window.addEventListener('studyforge-settings-updated', handleSettingsUpdate);
    return () => window.removeEventListener('studyforge-settings-updated', handleSettingsUpdate);
  }, [isRunning]);

  // Switch modes
  const handleModeChange = (mode) => {
    setIsRunning(false);
    setTimerMode(mode);
    setTimeLeft(modeSettings[mode]);
  };

  // Timer Tick Hook
  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            setIsRunning(false);
            
            // Log session data to Supabase Database
            const durationMinutes = Math.round(modeSettings[timerMode] / 60);
            logSessionToSupabase(timerMode, durationMinutes);

            alert(`Timer completed! Time for a ${timerMode === 'work' ? 'break' : 'session'}!`);
            return modeSettings[timerMode === 'work' ? 'shortBreak' : 'work'];
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }

    return () => clearInterval(timerRef.current);
  }, [isRunning, timerMode]);

  const toggleTimer = () => {
    setIsRunning(!isRunning);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setTimeLeft(modeSettings[timerMode]);
  };

  // Format MM:SS
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Task Helpers
  const handleAddTask = (e) => {
    e.preventDefault();
    if (!newTaskText.trim()) return;

    const newTask = {
      id: Date.now(),
      text: newTaskText,
      completed: false,
      pomos: newTaskPomos,
    };

    setTasks(prev => [...prev, newTask]);
    setNewTaskText('');
    setNewTaskPomos(1);
  };

  const toggleTaskCompletion = (id) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const handleDeleteTask = (id) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  // Circle Progress calculations
  const totalDuration = modeSettings[timerMode];
  const progressPercent = ((totalDuration - timeLeft) / totalDuration) * 100;
  const strokeDashoffset = 283 - (283 * progressPercent) / 100;

  // Mock Progress Analytics data
  const progressStats = [
    { subject: 'AI Socratic Tutoring', value: 85, color: 'var(--primary)', detail: 'Level 4/5 • 45 concepts mastered' },
    { subject: 'Calculus Spaced Recall', value: 60, color: 'var(--accent)', detail: 'Level 3/5 • 18 cards reviewed' },
    { subject: 'Biology Condensation', value: 72, color: 'var(--secondary)', detail: 'Level 3/5 • 4 summaries created' },
    { subject: 'Academic Essay Audits', value: 90, color: '#f472b6', detail: 'Level 5/5 • 12 drafts analyzed' }
  ];

  // Mock Activity Timeline data
  const historyLogs = [
    { id: 1, action: 'Tutored by Lila (Conceptual Physics)', time: '2h ago', details: 'Discussed Newton\'s 3rd Law for 15 mins.' },
    { id: 2, action: 'Quiz Passed: Cellular Respiration', time: '4h ago', details: 'Score: 9/10 (90% accuracy)' },
    { id: 3, action: 'Document Summarized: History Ch. 4', time: 'Yesterday', details: 'Condensed 4,500 words to 5 key bullet points.' },
    { id: 4, action: 'Essay Audited: Macbeth Analysis', time: '2 days ago', details: 'Readability score improved by 12 points.' }
  ];

  return (
    <div className="planner-view animated-view">
      <div className="planner-layout">
        
        {/* Left Column: Pomodoro Focus Space */}
        <div className="focus-panel glass-card">
          <h3>Focus Space</h3>
          <p className="panel-desc">Structure your study blocks with the Pomodoro technique. Work hard, rest well.</p>

          <div className="timer-workspace">
            {/* Mode Selectors */}
            <div className="timer-modes">
              <button className={`mode-btn ${timerMode === 'work' ? 'active' : ''}`} onClick={() => handleModeChange('work')}>
                Work Session ({Math.round(modeSettings.work / 60)}m)
              </button>
              <button className={`mode-btn ${timerMode === 'shortBreak' ? 'active' : ''}`} onClick={() => handleModeChange('shortBreak')}>
                Short Break ({Math.round(modeSettings.shortBreak / 60)}m)
              </button>
              <button className={`mode-btn ${timerMode === 'longBreak' ? 'active' : ''}`} onClick={() => handleModeChange('longBreak')}>
                Long Break ({Math.round(modeSettings.longBreak / 60)}m)
              </button>
            </div>

            {/* Circular Timer Visual */}
            <div className="timer-circle-container">
              <svg className="timer-ring" width="200" height="200" viewBox="0 0 100 100">
                <circle className="timer-ring-bg" cx="50" cy="50" r="45" />
                <circle
                  className="timer-ring-progress"
                  cx="50"
                  cy="50"
                  r="45"
                  style={{
                    strokeDasharray: '283',
                    strokeDashoffset: strokeDashoffset,
                    stroke: timerMode === 'work' ? 'var(--primary)' : 'var(--secondary)'
                  }}
                />
              </svg>
              <div className="timer-clock">
                <h2>{formatTime(timeLeft)}</h2>
                <span>{timerMode === 'work' ? 'FOCUS TIME' : 'BREAK TIME'}</span>
              </div>
            </div>

            {/* Control Actions */}
            <div className="timer-controls">
              <button className={`btn-primary control-start-btn ${isRunning ? 'paused' : ''}`} onClick={toggleTimer}>
                {isRunning ? 'Pause Session' : 'Start Session'}
              </button>
              <button className="btn-secondary" onClick={resetTimer}>Reset</button>
            </div>
          </div>
        </div>

        {/* Right Column: Tabbed Organizer Space (Checklist, Progress, Logs) */}
        <div className="tasks-panel glass-card">
          {/* Tab Buttons */}
          <div className="planner-tabs-row">
            <button className={`planner-tab-btn ${activeTab === 'checklist' ? 'active' : ''}`} onClick={() => setActiveTab('checklist')}>
              Checklist ({tasks.filter(t => !t.completed).length})
            </button>
            <button className={`planner-tab-btn ${activeTab === 'progress' ? 'active' : ''}`} onClick={() => setActiveTab('progress')}>
              Mastery Progress
            </button>
            <button className={`planner-tab-btn ${activeTab === 'logs' ? 'active' : ''}`} onClick={() => setActiveTab('logs')}>
              Activity Logs
            </button>
          </div>

          <div className="planner-tab-viewport">
            {/* 1. Checklist Tab */}
            {activeTab === 'checklist' && (
              <div className="task-planner-workspace tab-fade-in">
                {/* Task input form */}
                <form onSubmit={handleAddTask} className="task-add-form">
                  <input
                    type="text"
                    placeholder="Enter study task (e.g. 'Solve calculus homework')"
                    value={newTaskText}
                    onChange={(e) => setNewTaskText(e.target.value)}
                  />
                  <div className="task-pomo-estimator">
                    <span>Pomos:</span>
                    <select value={newTaskPomos} onChange={(e) => setNewTaskPomos(Number(e.target.value))}>
                      <option value="1">1 (25m)</option>
                      <option value="2">2 (50m)</option>
                      <option value="3">3 (75m)</option>
                      <option value="4">4 (100m)</option>
                    </select>
                  </div>
                  <button type="submit" className="btn-primary task-add-btn">+</button>
                </form>

                {/* Tasks list */}
                <div className="tasks-list">
                  {tasks.length > 0 ? (
                    tasks.map((task) => (
                      <div key={task.id} className={`task-item ${task.completed ? 'completed' : ''}`}>
                        <label className="task-checkbox-label">
                          <input
                            type="checkbox"
                            checked={task.completed}
                            onChange={() => toggleTaskCompletion(task.id)}
                          />
                          <span className="task-text">{task.text}</span>
                        </label>
                        
                        <div className="task-meta">
                          <span className="task-pomos-badge">Blocks: {task.pomos}</span>
                          <button onClick={() => handleDeleteTask(task.id)} className="task-delete-btn" title="Delete task">
                            ✕
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="tasks-empty">
                      <p>All targets clear! Add a task above to schedule.</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 2. Mastery Progress Tab */}
            {activeTab === 'progress' && (
              <div className="planner-progress-list tab-fade-in">
                {progressStats.map((stat, idx) => (
                  <div key={idx} className="planner-progress-item">
                    <div className="planner-progress-meta">
                      <span>{stat.subject}</span>
                      <span>{stat.value}%</span>
                    </div>
                    <div className="planner-progress-track">
                      <div className="planner-progress-fill" style={{ width: `${stat.value}%`, backgroundColor: stat.color }}></div>
                    </div>
                    <span className="planner-progress-detail">{stat.detail}</span>
                  </div>
                ))}
              </div>
            )}

            {/* 3. Activity Logs Tab */}
            {activeTab === 'logs' && (
              <div className="planner-logs-list tab-fade-in">
                {historyLogs.map(log => (
                  <div key={log.id} className="planner-log-item">
                    <div className="planner-log-header">
                      <span>{log.action}</span>
                      <span className="planner-log-time">{log.time}</span>
                    </div>
                    <span className="planner-log-details">{log.details}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .planner-layout {
          display: grid;
          grid-template-columns: 1.2fr 1.3fr;
          gap: 24px;
          height: calc(100vh - 160px);
          min-height: 500px;
        }

        .focus-panel, .tasks-panel {
          display: flex;
          flex-direction: column;
          height: 100%;
        }

        .panel-desc {
          font-size: 0.8rem;
          color: var(--text-secondary);
          margin-bottom: 20px;
        }

        .timer-workspace {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 24px;
          flex: 1;
        }

        .timer-modes {
          display: flex;
          gap: 8px;
          width: 100%;
        }

        .mode-btn {
          flex: 1;
          padding: 10px;
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          font-size: 0.76rem;
          font-weight: 600;
          color: var(--text-secondary);
          transition: all var(--transition-normal);
        }

        .mode-btn:hover {
          color: var(--text-primary);
        }

        .mode-btn.active {
          background: rgba(255, 255, 255, 0.05);
          border-color: var(--primary);
          color: var(--text-primary);
          box-shadow: 0 0 12px rgba(99, 102, 241, 0.1);
        }

        /* Circular clock setup */
        .timer-circle-container {
          position: relative;
          width: 200px;
          height: 200px;
        }

        .timer-ring {
          transform: rotate(-90deg);
        }

        .timer-ring-bg {
          fill: none;
          stroke: rgba(255, 255, 255, 0.03);
          stroke-width: 5;
        }

        .timer-ring-progress {
          fill: none;
          stroke-width: 5;
          stroke-linecap: round;
          transition: stroke-dashoffset 0.3s linear;
        }

        .timer-clock {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
        }

        .timer-clock h2 {
          font-size: 2.5rem;
          font-weight: 700;
          color: var(--text-primary);
          font-variant-numeric: tabular-nums;
        }

        .timer-clock span {
          font-size: 0.65rem;
          font-weight: 700;
          color: var(--text-muted);
          letter-spacing: 0.1em;
          margin-top: 4px;
        }

        .timer-controls {
          display: flex;
          align-items: center;
          gap: 12px;
          width: 100%;
        }

        .control-start-btn {
          flex: 1;
        }

        .control-start-btn.paused {
          background: linear-gradient(135deg, var(--accent), var(--primary));
        }

        /* Tab Header inside right panel */
        .planner-tabs-row {
          display: flex;
          gap: 4px;
          border-bottom: 1px solid var(--border-color);
          padding-bottom: 8px;
          margin-bottom: 20px;
        }

        .planner-tab-btn {
          padding: 6px 12px;
          font-size: 0.8rem;
          background: transparent;
          border: none;
          color: var(--text-secondary);
          font-weight: 600;
          border-radius: var(--radius-sm);
          cursor: pointer;
          transition: all var(--transition-fast);
        }

        .planner-tab-btn:hover {
          color: var(--text-primary);
          background: rgba(255, 255, 255, 0.02);
        }

        .planner-tab-btn.active {
          color: var(--primary);
          background: var(--primary-glow);
        }

        .planner-tab-viewport {
          flex: 1;
          overflow-y: auto;
          padding-right: 4px;
        }

        .tab-fade-in {
          animation: tabContentFade 0.25s ease forwards;
        }

        @keyframes tabContentFade {
          from { opacity: 0; transform: translateY(4px); }
          to { opacity: 1; transform: translateY(0); }
        }

        /* Tasks list styles */
        .task-planner-workspace {
          display: flex;
          flex-direction: column;
          gap: 16px;
          height: 100%;
          overflow: hidden;
        }

        .task-add-form {
          display: flex;
          gap: 10px;
        }

        .task-add-form input {
          flex: 1;
        }

        .task-pomo-estimator {
          display: flex;
          align-items: center;
          gap: 6px;
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          padding: 0 12px;
          font-size: 0.8rem;
          color: var(--text-secondary);
        }

        .task-pomo-estimator select {
          border: none;
          background: transparent;
          padding: 0;
          width: auto;
          color: var(--text-primary);
          cursor: pointer;
        }

        .task-add-btn {
          padding: 0 16px !important;
          font-size: 1.2rem;
        }

        .tasks-list {
          flex: 1;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .task-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 14px 16px;
          background: rgba(255, 255, 255, 0.01);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          transition: all var(--transition-fast);
        }

        .task-checkbox-label {
          display: flex;
          align-items: center;
          gap: 12px;
          cursor: pointer;
          flex: 1;
        }

        .task-checkbox-label input {
          width: 18px;
          height: 18px;
          cursor: pointer;
          accent-color: var(--primary);
        }

        .task-text {
          font-size: 0.85rem;
          color: var(--text-primary);
          transition: color var(--transition-fast);
        }

        .task-item.completed .task-text {
          text-decoration: line-through;
          color: var(--text-muted);
        }

        .task-meta {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .task-pomos-badge {
          font-size: 0.72rem;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid var(--border-color);
          padding: 2px 8px;
          border-radius: 100px;
          color: var(--text-secondary);
        }

        .task-delete-btn {
          background: transparent;
          border: none;
          color: var(--text-muted);
          font-size: 0.82rem;
          cursor: pointer;
          opacity: 0.5;
          transition: opacity var(--transition-fast);
        }

        .task-delete-btn:hover {
          opacity: 1;
          color: #ef4444;
        }

        .tasks-empty {
          display: flex;
          align-items: center;
          justify-content: center;
          height: 100%;
          color: var(--text-muted);
          font-size: 0.85rem;
        }

        /* Progress list in planner */
        .planner-progress-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .planner-progress-item {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .planner-progress-meta {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 0.8rem;
          font-weight: 600;
        }

        .planner-progress-track {
          height: 6px;
          background: rgba(255, 255, 255, 0.04);
          border-radius: 100px;
          overflow: hidden;
        }

        .planner-progress-fill {
          height: 100%;
          border-radius: 100px;
          transition: width 0.8s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .planner-progress-detail {
          font-size: 0.7rem;
          color: var(--text-muted);
        }

        /* Logs timeline in planner */
        .planner-logs-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .planner-log-item {
          display: flex;
          flex-direction: column;
          gap: 2px;
          padding: 8px 12px;
          background: rgba(255, 255, 255, 0.01);
          border-left: 2px solid var(--secondary);
          border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
        }

        .planner-log-item:nth-child(even) {
          border-left-color: var(--accent);
        }

        .planner-log-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 0.8rem;
          font-weight: 600;
          color: var(--text-primary);
        }

        .planner-log-time {
          font-size: 0.65rem;
          color: var(--text-muted);
        }

        .planner-log-details {
          font-size: 0.72rem;
          color: var(--text-secondary);
        }

        @media (max-width: 900px) {
          .planner-layout {
            grid-template-columns: 1fr;
            height: auto;
          }
          .tasks-panel {
            min-height: 400px;
          }
        }
      `}} />
    </div>
  );
}
