import React from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import SolarSystemBg from './SolarSystemBg';
import { useAuth } from './AuthContext';

export default function AppLayout({ currentView, onViewChange, theme, onThemeChange, bgAnimations, children }) {
  const { user, isAuthenticated, logout } = useAuth();

  return (
    <div className="app-container">
      {/* Live Solar System Background Wallpaper */}
      <SolarSystemBg animationsEnabled={bgAnimations} />

      {/* Collapsible/Responsive Sidebar Navigation */}
      <Sidebar currentView={currentView} onViewChange={onViewChange} />

      {/* Main Content Layout Container */}
      <main className="main-content">
        <Header 
          currentView={currentView} 
          isAuth={isAuthenticated} 
          name={user?.name || ''} 
          onLogout={logout} 
          theme={theme}
          onThemeChange={onThemeChange}
        />
        
        {/* Dynamic Inner Viewport */}
        <section className="content-viewport">
          {children}
        </section>
      </main>
    </div>
  );
}
