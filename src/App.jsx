import React, { useState, useEffect } from 'react';
import LandingPage from './components/LandingPage';
import SolarSystemBg from './components/SolarSystemBg';
import Dashboard from './components/Dashboard';
import AITutor from './components/StudyCompanion';
import AISummarizer from './components/Summarizer';
import FlashcardsQuiz from './components/FlashcardQuiz';
import WritingCoach from './components/WritingCoach';
import FocusPlanner from './components/StudyPlanner';
import Settings from './components/Settings';
import AppLayout from './components/AppLayout';
import AuthScreen from './components/AuthScreen';
import { AuthProvider, useAuth } from './components/AuthContext';
import AdminUpload from './pages/AdminUpload';

function AppContent() {
  const [view, setView] = useState(() => {
    if (window.location.pathname === '/admin-upload') {
      return 'admin-upload';
    }
    return 'landing';
  }); // 'landing', 'dashboard', 'tutor', 'summarizer', 'quiz', 'writing', 'planner', 'settings', 'login', 'signup', 'admin-upload'
  const [theme, setTheme] = useState(() => localStorage.getItem('studyforge-theme') || 'dark');
  const [bgAnimations, setBgAnimations] = useState(() => localStorage.getItem('studyforge-animations') !== 'false');
  const { isAuthenticated } = useAuth();

  // State to hold imported content from AI Tutor responses
  const [importedFlashcards, setImportedFlashcards] = useState(null); // { text, question }
  const [importedSummary, setImportedSummary] = useState(null); // { text, question }

  // Force dark theme on landing and auth views to lock public site in dark mode
  useEffect(() => {
    if (view === 'landing' || view === 'login' || view === 'signup') {
      document.documentElement.removeAttribute('data-theme');
    } else {
      if (theme === 'dark') {
        document.documentElement.removeAttribute('data-theme');
      } else {
        document.documentElement.setAttribute('data-theme', theme);
      }
      localStorage.setItem('studyforge-theme', theme);
    }
  }, [view, theme]);

  // Synchronize layout view with global session state
  useEffect(() => {
    if (isAuthenticated) {
      if (view === 'landing' || view === 'login' || view === 'signup') {
        setView('dashboard');
      }
    } else {
      if (view !== 'login' && view !== 'signup' && view !== 'landing' && view !== 'admin-upload') {
        setView('landing');
      }
    }
  }, [isAuthenticated, view]);

  // Listen to performance settings changes in real-time
  useEffect(() => {
    const handleSettingsChange = () => {
      setBgAnimations(localStorage.getItem('studyforge-animations') !== 'false');
    };
    window.addEventListener('studyforge-settings-updated', handleSettingsChange);
    return () => window.removeEventListener('studyforge-settings-updated', handleSettingsChange);
  }, []);

  const renderActiveView = () => {
    switch (view) {
      case 'dashboard':
        return <Dashboard onViewChange={setView} />;
      case 'tutor':
        return (
          <AITutor 
            onImportFlashcards={(text, question) => {
              setImportedFlashcards({ text, question });
              setView('quiz');
            }} 
            onImportSummary={(text, question) => {
              setImportedSummary({ text, question });
              setView('summarizer');
            }} 
          />
        );
      case 'summarizer':
        return (
          <AISummarizer 
            importedSummary={importedSummary} 
            clearImportedSummary={() => setImportedSummary(null)} 
          />
        );
      case 'quiz':
        return (
          <FlashcardsQuiz 
            importedFlashcards={importedFlashcards} 
            clearImportedFlashcards={() => setImportedFlashcards(null)} 
          />
        );
      case 'writing':
        return <WritingCoach />;
      case 'planner':
        return <FocusPlanner />;
      case 'settings':
        return <Settings />;
      case 'admin-upload':
        return <AdminUpload />;
      default:
        return <Dashboard onViewChange={setView} />;
    }
  };

  if (view === 'landing') {
    return (
      <div className="landing-layout-wrapper">
        <SolarSystemBg animationsEnabled={bgAnimations} />
        <LandingPage onViewChange={setView} />
      </div>
    );
  }

  if (view === 'login' || view === 'signup') {
    return (
      <AuthScreen 
        initialMode={view} 
        onViewChange={setView} 
      />
    );
  }

  return (
    <AppLayout 
      currentView={view} 
      onViewChange={setView} 
      theme={theme} 
      onThemeChange={setTheme}
      bgAnimations={bgAnimations}
    >
      {renderActiveView()}
    </AppLayout>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

