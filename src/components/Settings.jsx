import React, { useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

export default function Settings() {
  const { user, updateProfile, updatePassword } = useAuth();
  const [activeTab, setActiveTab] = useState('profile'); // 'profile', 'study', 'prefs'
  
  // Tab 1: Profile State
  const [fullName, setFullName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');

  // Sync profile details when user changes
  useEffect(() => {
    if (user) {
      setFullName(user.name || '');
      setEmail(user.email || '');
    }
  }, [user]);
  const [profilePic, setProfilePic] = useState(null);
  const [profilePicPreview, setProfilePicPreview] = useState(null);
  
  // Tab 1: Change Password State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [passwordChecks, setPasswordChecks] = useState({
    length: false,
    hasLetter: false,
    hasNumber: false
  });
  const [profileErrors, setProfileErrors] = useState({});
  const [passwordErrors, setPasswordErrors] = useState({});

  // Focus Timer Customization State
  const [focusTime, setFocusTime] = useState(() => Number(localStorage.getItem('studyforge-focus-time')) || 25);
  const [shortBreak, setShortBreak] = useState(() => Number(localStorage.getItem('studyforge-short-break')) || 5);
  const [longBreak, setLongBreak] = useState(() => Number(localStorage.getItem('studyforge-long-break')) || 10);

  // Tab 3: Preferences State
  const [soundEffects, setSoundEffects] = useState(() => localStorage.getItem('studyforge-sounds') !== 'false');
  const [notifications, setNotifications] = useState(() => localStorage.getItem('studyforge-notifications') !== 'false');
  const [bgAnimations, setBgAnimations] = useState(() => localStorage.getItem('studyforge-animations') !== 'false');

  // Page Action States
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // Password strength check hook
  useEffect(() => {
    setPasswordChecks({
      length: newPassword.length >= 8,
      hasLetter: /[a-zA-Z]/.test(newPassword),
      hasNumber: /\d/.test(newPassword)
    });
  }, [newPassword]);

  const getPasswordPercent = () => {
    let count = 0;
    if (passwordChecks.length) count++;
    if (passwordChecks.hasLetter) count++;
    if (passwordChecks.hasNumber) count++;
    return (count / 3) * 100;
  };

  const getPasswordLabel = () => {
    const pct = getPasswordPercent();
    if (pct === 0) return { label: 'Empty', color: 'transparent' };
    if (pct <= 33) return { label: 'Weak', color: '#ef4444' };
    if (pct <= 66) return { label: 'Medium', color: '#f59e0b' };
    return { label: 'Strong', color: '#10b981' };
  };

  // Image Upload handler
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfilePic(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePicPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Validate form submission
  const validateForm = () => {
    const tempProfileErrors = {};
    const tempPasswordErrors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!fullName.trim()) {
      tempProfileErrors.name = "Full name is required.";
    }

    if (!email) {
      tempProfileErrors.email = "Email is required.";
    } else if (!emailRegex.test(email)) {
      tempProfileErrors.email = "Please enter a valid email address.";
    }

    if (currentPassword || newPassword || confirmPassword) {
      if (!currentPassword) {
        tempPasswordErrors.current = "Current password is required to update.";
      }
      if (!newPassword) {
        tempPasswordErrors.new = "New password is required.";
      } else {
        if (!passwordChecks.length) {
          tempPasswordErrors.new = "Password must be at least 8 characters.";
        } else if (!passwordChecks.hasLetter || !passwordChecks.hasNumber) {
          tempPasswordErrors.new = "Password must contain letters and numbers.";
        }
      }
      if (newPassword !== confirmPassword) {
        tempPasswordErrors.confirm = "Passwords do not match.";
      }
    }

    setProfileErrors(tempProfileErrors);
    setPasswordErrors(tempPasswordErrors);

    return Object.keys(tempProfileErrors).length === 0 && Object.keys(tempPasswordErrors).length === 0;
  };

  // Save changes handler
  const handleSave = async () => {
    if (!validateForm()) {
      setActiveTab('profile'); // Switch back to see errors
      return;
    }

    setIsSaving(true);
    setSaveSuccess(false);

    try {
      // 1. If password fields are filled, update password in Supabase
      if (newPassword) {
        const res = await updatePassword(currentPassword, newPassword);
        if (!res.success) {
          setPasswordErrors({ new: res.error });
          setIsSaving(false);
          setActiveTab('profile');
          return;
        }
      }

      // 2. If name has changed, update profile name in Supabase
      if (fullName.trim() !== user?.name) {
        const res = await updateProfile(fullName.trim());
        if (!res.success) {
          setProfileErrors({ name: res.error });
          setIsSaving(false);
          setActiveTab('profile');
          return;
        }
      }

      // Save custom configurations in localStorage
      localStorage.setItem('studyforge-focus-time', focusTime);
      localStorage.setItem('studyforge-short-break', shortBreak);
      localStorage.setItem('studyforge-long-break', longBreak);
      
      localStorage.setItem('studyforge-sounds', soundEffects);
      localStorage.setItem('studyforge-notifications', notifications);
      localStorage.setItem('studyforge-animations', bgAnimations);

      // Trigger custom event so SolarSystemBg / StudyPlanner listen to changes
      window.dispatchEvent(new Event('studyforge-settings-updated'));

      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
      
      // Clear password fields on success
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  const pwStrength = getPasswordLabel();

  return (
    <div className="settings-view animated-view">
      <div className="settings-card glass-card">
        {/* Settings Workspace Layout */}
        <div className="settings-layout">
          
          {/* Left Navigation Bar */}
          <aside className="settings-sidebar">
            <button 
              className={`settings-nav-btn ${activeTab === 'profile' ? 'active' : ''}`}
              onClick={() => setActiveTab('profile')}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              <span>Account Profile</span>
            </button>

            <button 
              className={`settings-nav-btn ${activeTab === 'prefs' ? 'active' : ''}`}
              onClick={() => setActiveTab('prefs')}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
              </svg>
              <span>Preferences</span>
            </button>
          </aside>

          {/* Right Content Viewport */}
          <main className="settings-viewport">
            
            {/* View 1: Account Profile Settings */}
            {activeTab === 'profile' && (
              <div className="settings-section animated-view">
                <h3 className="settings-section-title">Account Profile Settings</h3>
                
                {/* Profile Pic Upload */}
                <div className="profile-pic-uploader">
                  <div className="profile-avatar-preview">
                    {profilePicPreview ? (
                      <img src={profilePicPreview} alt="Profile Preview" />
                    ) : (
                      <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                        <circle cx="12" cy="7" r="4" />
                      </svg>
                    )}
                  </div>
                  <div className="upload-metadata">
                    <label className="btn-secondary upload-btn">
                      Upload Picture
                      <input type="file" accept="image/*" onChange={handleImageChange} style={{ display: 'none' }} />
                    </label>
                    <p className="upload-tip">Supports JPG, PNG, or GIF up to 2MB.</p>
                  </div>
                </div>

                <div className="settings-form-grid">
                  <div className={`settings-input-group ${profileErrors.name ? 'has-error' : ''}`}>
                    <label>Full Name</label>
                    <input 
                      type="text" 
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Enter full name"
                    />
                    {profileErrors.name && <span className="error-text">{profileErrors.name}</span>}
                  </div>
                  
                  <div className={`settings-input-group ${profileErrors.email ? 'has-error' : ''}`}>
                    <label>Email Address</label>
                    <input 
                      type="email" 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="student@school.edu"
                    />
                    {profileErrors.email && <span className="error-text">{profileErrors.email}</span>}
                  </div>
                </div>

                {/* Password Management */}
                <div className="password-update-box">
                  <h4 className="settings-sub-title">Change Password</h4>
                  <div className="settings-form-grid mt-2">
                    
                    {/* Current password */}
                    <div className={`settings-input-group ${passwordErrors.current ? 'has-error' : ''}`}>
                      <label>Current Password</label>
                      <div className="settings-input-wrapper">
                        <input 
                          type={showCurrentPassword ? "text" : "password"} 
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          placeholder="••••••••"
                        />
                        <button type="button" className="pw-visibility-btn" onClick={() => setShowCurrentPassword(!showCurrentPassword)}>
                          {showCurrentPassword ? 'Hide' : 'Show'}
                        </button>
                      </div>
                      {passwordErrors.current && <span className="error-text">{passwordErrors.current}</span>}
                    </div>

                    {/* New password */}
                    <div className={`settings-input-group ${passwordErrors.new ? 'has-error' : ''}`}>
                      <label>New Password</label>
                      <div className="settings-input-wrapper">
                        <input 
                          type={showNewPassword ? "text" : "password"} 
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="••••••••"
                        />
                        <button type="button" className="pw-visibility-btn" onClick={() => setShowNewPassword(!showNewPassword)}>
                          {showNewPassword ? 'Hide' : 'Show'}
                        </button>
                      </div>
                      
                      {/* Password strength indicators */}
                      {newPassword && (
                        <div className="settings-pw-meter mt-2">
                          <div className="settings-meter-bar">
                            <div className="settings-meter-fill" style={{ width: `${getPasswordPercent()}%`, backgroundColor: pwStrength.color }}></div>
                          </div>
                          <span className="settings-meter-label">Strength: <strong style={{ color: pwStrength.color }}>{pwStrength.label}</strong></span>
                        </div>
                      )}
                      {passwordErrors.new && <span className="error-text">{passwordErrors.new}</span>}
                    </div>

                    {/* Confirm password */}
                    <div className={`settings-input-group ${passwordErrors.confirm ? 'has-error' : ''}`}>
                      <label>Confirm New Password</label>
                      <input 
                        type="password" 
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                      />
                      {passwordErrors.confirm && <span className="error-text">{passwordErrors.confirm}</span>}
                    </div>

                  </div>
                </div>
              </div>
            )}

            {/* View 3: Preferences & Performance Settings */}
            {activeTab === 'prefs' && (
              <div className="settings-section animated-view">
                <h3 className="settings-section-title">Preferences & Notifications</h3>
                
                <div className="preference-list">
                  
                  {/* Sound Toggle */}
                  <div className="preference-item">
                    <div className="pref-meta">
                      <span className="pref-title">Sound Effects</span>
                      <span className="pref-desc">Sound alarms and ticks for completed Pomodoro focus blocks.</span>
                    </div>
                    <label className="switch-toggle">
                      <input 
                        type="checkbox" 
                        checked={soundEffects}
                        onChange={(e) => setSoundEffects(e.target.checked)}
                      />
                      <span className="switch-slider"></span>
                    </label>
                  </div>

                  {/* Browser Notifications Toggle */}
                  <div className="preference-item">
                    <div className="pref-meta">
                      <span className="pref-title">Browser Notifications</span>
                      <span className="pref-desc">Trigger system notifications when study timers run out.</span>
                    </div>
                    <label className="switch-toggle">
                      <input 
                        type="checkbox" 
                        checked={notifications}
                        onChange={(e) => setNotifications(e.target.checked)}
                      />
                      <span className="switch-slider"></span>
                    </label>
                  </div>

                  {/* Bg Animations Performance Toggle */}
                  <div className="preference-item">
                    <div className="pref-meta">
                      <span className="pref-title">Ambient Background Animations</span>
                      <span className="pref-desc">Toggle the orbiting solar system star animations to optimize CPU efficiency.</span>
                    </div>
                    <label className="switch-toggle">
                      <input 
                        type="checkbox" 
                        checked={bgAnimations}
                        onChange={(e) => setBgAnimations(e.target.checked)}
                      />
                      <span className="switch-slider"></span>
                    </label>
                  </div>

                </div>

                {/* Focus Timer customization sliders */}
                <div className="focus-intervals-customizer mt-5 pt-4 border-t border-slate-800">
                  <h4 className="settings-sub-title">Focus Planner & Timer Intervals</h4>
                  <p className="settings-desc-para">Set custom Pomodoro lengths. These update the Study Planner workspace timer.</p>
                  
                  <div className="slider-group mt-3">
                    <div className="slider-meta">
                      <span>Focus Duration</span>
                      <strong className="slider-value-badge">{focusTime} mins</strong>
                    </div>
                    <input 
                      type="range" 
                      min="10" 
                      max="60" 
                      step="5"
                      value={focusTime}
                      onChange={(e) => setFocusTime(Number(e.target.value))}
                      className="settings-slider"
                    />
                  </div>

                  <div className="slider-group mt-3">
                    <div className="slider-meta">
                      <span>Short Break Duration</span>
                      <strong className="slider-value-badge">{shortBreak} mins</strong>
                    </div>
                    <input 
                      type="range" 
                      min="1" 
                      max="15" 
                      step="1"
                      value={shortBreak}
                      onChange={(e) => setShortBreak(Number(e.target.value))}
                      className="settings-slider"
                    />
                  </div>

                  <div className="slider-group mt-3">
                    <div className="slider-meta">
                      <span>Long Break Duration</span>
                      <strong className="slider-value-badge">{longBreak} mins</strong>
                    </div>
                    <input 
                      type="range" 
                      min="5" 
                      max="45" 
                      step="5"
                      value={longBreak}
                      onChange={(e) => setLongBreak(Number(e.target.value))}
                      className="settings-slider"
                    />
                  </div>
                </div>

                {/* Danger Zone */}
                <div className="danger-zone-box mt-5">
                  <h4 className="danger-title">Danger Zone</h4>
                  <div className="danger-content">
                    <p className="settings-desc-para">Once you delete your account, your study logs, checklist logs, and progress history are permanently deleted.</p>
                    <button type="button" className="btn-danger-outline" onClick={() => setShowDeleteModal(true)}>
                      Delete Account
                    </button>
                  </div>
                </div>

              </div>
            )}

          </main>
        </div>

        {/* Dynamic Status message alert */}
        {saveSuccess && (
          <div className="settings-toast-alert animated-view">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2.5">
              <polyline points="20 6 9 17 4 12" />
            </svg>
            <span>Settings Saved Successfully</span>
          </div>
        )}

        {/* Save Changes Floating Action Button */}
        <div className="save-floating-container">
          <button 
            type="button" 
            className="btn-primary settings-save-fab flex items-center justify-center gap-2"
            onClick={handleSave}
            disabled={isSaving}
          >
            {isSaving ? (
              <>
                <span className="settings-spinner"></span>
                <span>Saving Changes...</span>
              </>
            ) : (
              <>
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <span>Save Changes</span>
              </>
            )}
          </button>
        </div>

      </div>

      {/* Delete Account Modal Confirmation overlay */}
      {showDeleteModal && (
        <div className="delete-modal-overlay animated-view" onClick={() => setShowDeleteModal(false)}>
          <div className="delete-modal-card glass-card" onClick={(e) => e.stopPropagation()}>
            <h3>Permanently Delete Account?</h3>
            <p>This action is irreversible. All of your flashcards, quiz scores, and settings logs will be wiped forever from the system.</p>
            <div className="delete-modal-actions mt-4">
              <button className="btn-secondary" onClick={() => setShowDeleteModal(false)}>Cancel</button>
              <button 
                className="btn-primary" 
                style={{ background: 'linear-gradient(135deg, #ef4444, #b91c1c)', boxShadow: '0 4px 14px rgba(239, 68, 68, 0.4)' }}
                onClick={() => {
                  setShowDeleteModal(false);
                  alert("Mock Account Deletion Triggered.");
                }}
              >
                Yes, Delete Account
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Localized Stylesheet */}
      <style dangerouslySetInnerHTML={{ __html: `
        .settings-view {
          max-width: 1100px;
          margin: 0 auto;
          padding-bottom: 64px;
        }

        .settings-card {
          padding: 0 !important;
          border-radius: var(--radius-xl) !important;
          overflow: hidden;
        }

        .settings-layout {
          display: flex;
          min-height: 520px;
        }

        /* Sidebar Nav List */
        .settings-sidebar {
          width: 220px;
          border-right: 1px solid var(--border-color);
          background: rgba(0, 0, 0, 0.05);
          display: flex;
          flex-direction: column;
          gap: 6px;
          padding: 24px 12px;
        }

        .settings-nav-btn {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 16px;
          border-radius: var(--radius-md);
          color: var(--text-secondary);
          background: transparent;
          cursor: pointer;
          font-family: inherit;
          font-size: 0.85rem;
          font-weight: 600;
          text-align: left;
          border: none;
          transition: all var(--transition-normal);
        }

        .settings-nav-btn:hover {
          color: var(--text-primary);
          background: rgba(255, 255, 255, 0.02);
        }

        .settings-nav-btn.active {
          color: var(--text-primary);
          background: var(--primary-glow);
          border-left: 3px solid var(--primary);
          padding-left: 13px;
        }

        /* Content Viewport */
        .settings-viewport {
          flex: 1;
          padding: 32px;
          padding-bottom: 96px; /* Added bottom clearance to prevent floating FAB from covering inputs or buttons */
          overflow-y: auto;
          position: relative;
        }

        .settings-section-title {
          font-size: 1.25rem;
          font-weight: 700;
          color: var(--text-primary);
          margin-bottom: 24px;
          border-bottom: 1px solid var(--border-color);
          padding-bottom: 12px;
        }

        .settings-sub-title {
          font-size: 0.95rem;
          font-weight: 700;
          color: var(--text-primary);
        }

        /* Profile Uploader section */
        .profile-pic-uploader {
          display: flex;
          align-items: center;
          gap: 20px;
          margin-bottom: 24px;
          padding-bottom: 20px;
          border-bottom: 1px solid var(--border-color);
        }

        .profile-avatar-preview {
          width: 64px;
          height: 64px;
          border-radius: 50%;
          background: var(--bg-surface-elevated);
          border: 1px solid var(--border-color);
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--text-muted);
          overflow: hidden;
        }

        .profile-avatar-preview img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .upload-metadata {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .upload-btn {
          cursor: pointer;
          display: inline-block;
          padding: 8px 16px !important;
          font-size: 0.78rem !important;
          border-radius: var(--radius-md) !important;
          text-align: center;
          font-weight: 600;
        }

        .upload-tip {
          font-size: 0.72rem;
          color: var(--text-muted);
        }

        /* Form Structures */
        .settings-form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }

        .settings-input-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .settings-input-group label {
          font-size: 0.75rem;
          font-weight: 600;
          color: var(--text-secondary);
        }

        .settings-input-group input, .settings-select {
          width: 100%;
          padding: 10px 14px;
          font-size: 0.85rem;
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          color: var(--text-primary);
          outline: none;
          transition: all var(--transition-fast);
        }

        .settings-input-group input:focus, .settings-select:focus {
          border-color: var(--primary);
          background: rgba(255, 255, 255, 0.04);
        }

        .settings-input-wrapper {
          position: relative;
          display: flex;
          align-items: center;
        }

        .settings-input-wrapper input {
          padding-right: 60px;
        }

        .pw-visibility-btn {
          position: absolute;
          right: 14px;
          background: transparent;
          border: none;
          color: var(--text-muted);
          cursor: pointer;
          font-size: 0.7rem;
          font-weight: 600;
        }

        .pw-visibility-btn:hover {
          color: var(--text-primary);
        }

        .error-text {
          font-size: 0.7rem;
          color: #ef4444;
          font-weight: 500;
        }

        .settings-input-group.has-error input {
          border-color: #ef4444 !important;
        }

        .password-update-box {
          margin-top: 28px;
          padding-top: 20px;
          border-top: 1px solid var(--border-color);
        }

        .settings-pw-meter {
          background: rgba(255, 255, 255, 0.01);
          border: 1px solid var(--border-color);
          padding: 8px 10px;
          border-radius: var(--radius-md);
        }

        .settings-meter-bar {
          height: 3px;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 100px;
          overflow: hidden;
          margin-bottom: 4px;
        }

        .settings-meter-fill {
          height: 100%;
          border-radius: 100px;
          transition: width 0.3s ease;
        }

        .settings-meter-label {
          font-size: 0.65rem;
          color: var(--text-muted);
        }

        /* Study Customization sliders */
        .slider-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .slider-meta {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 0.8rem;
          color: var(--text-secondary);
        }

        .slider-value-badge {
          background: var(--primary-glow);
          color: var(--primary);
          padding: 2px 8px;
          border-radius: 4px;
          font-size: 0.75rem;
          border: 1px solid rgba(99, 102, 241, 0.15);
        }

        .settings-slider {
          -webkit-appearance: none;
          appearance: none;
          width: 100%;
          height: 6px;
          border-radius: 100px;
          background: rgba(255, 255, 255, 0.05) !important;
          outline: none;
          padding: 0 !important;
        }

        .settings-slider::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: var(--primary);
          cursor: pointer;
          border: 2px solid var(--bg-surface);
          box-shadow: 0 0 10px rgba(99, 102, 241, 0.5);
          transition: transform 0.1s ease;
        }

        .settings-slider::-webkit-slider-thumb:hover {
          transform: scale(1.15);
        }

        /* Preference list items with toggles */
        .preference-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .preference-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px;
          background: rgba(255, 255, 255, 0.01);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-lg);
        }

        .pref-meta {
          display: flex;
          flex-direction: column;
          gap: 4px;
          padding-right: 20px;
        }

        .pref-title {
          font-size: 0.88rem;
          font-weight: 600;
          color: var(--text-primary);
        }

        .pref-desc {
          font-size: 0.76rem;
          color: var(--text-muted);
          line-height: 1.4;
        }

        /* Toggle Switches */
        .switch-toggle {
          position: relative;
          display: inline-block;
          width: 44px;
          height: 24px;
          flex-shrink: 0;
        }

        .switch-toggle input {
          opacity: 0;
          width: 0;
          height: 0;
        }

        .switch-slider {
          position: absolute;
          cursor: pointer;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: rgba(255, 255, 255, 0.04);
          border: 1px solid var(--border-color);
          border-radius: 24px;
          transition: .3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .switch-slider:before {
          position: absolute;
          content: "";
          height: 16px;
          width: 16px;
          left: 3px;
          bottom: 3px;
          background-color: var(--text-secondary);
          border-radius: 50%;
          transition: .3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .switch-toggle input:checked + .switch-slider {
          background-color: var(--primary-glow);
          border-color: var(--primary);
        }

        .switch-toggle input:checked + .switch-slider:before {
          transform: translateX(20px);
          background-color: var(--primary);
          box-shadow: 0 0 8px rgba(99, 102, 241, 0.5);
        }

        /* Danger Zone */
        .danger-zone-box {
          border-top: 1px dashed rgba(239, 68, 68, 0.2);
          padding-top: 24px;
          margin-top: 40px;
        }

        .danger-title {
          font-size: 0.95rem;
          color: #f87171;
          margin-bottom: 8px;
        }

        .danger-content {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 14px;
          background: rgba(239, 68, 68, 0.01);
          border: 1px solid rgba(239, 68, 68, 0.1);
          padding: 16px;
          border-radius: var(--radius-lg);
        }

        .btn-danger-outline {
          background: transparent;
          border: 1px solid rgba(239, 68, 68, 0.4);
          color: #f87171;
          font-size: 0.8rem;
          font-weight: 600;
          padding: 8px 16px;
          border-radius: var(--radius-md);
          cursor: pointer;
          transition: all var(--transition-fast);
          flex-shrink: 0;
        }

        .btn-danger-outline:hover {
          background: rgba(239, 68, 68, 0.1);
          border-color: #ef4444;
          color: #ef4444;
          box-shadow: 0 0 10px rgba(239, 68, 68, 0.15);
        }

        .settings-desc-para {
          font-size: 0.78rem;
          color: var(--text-muted);
          line-height: 1.45;
        }

        /* Save Floating Container */
        .save-floating-container {
          position: absolute;
          bottom: 24px;
          right: 24px;
          z-index: 100;
        }

        .settings-save-fab {
          padding: 12px 20px !important;
          border-radius: var(--radius-md) !important;
          box-shadow: 0 4px 14px rgba(99, 102, 241, 0.3), 0 0 8px rgba(168, 85, 247, 0.1);
        }

        .settings-spinner {
          width: 14px;
          height: 14px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-radius: 50%;
          border-top-color: #fff;
          animation: spin 0.8s linear infinite;
        }

        /* Toast Alert notification */
        .settings-toast-alert {
          position: absolute;
          bottom: 24px;
          left: 32px;
          display: flex;
          align-items: center;
          gap: 8px;
          background: rgba(16, 185, 129, 0.08);
          border: 1px solid rgba(16, 185, 129, 0.2);
          color: #34d399;
          font-size: 0.8rem;
          font-weight: 600;
          padding: 10px 16px;
          border-radius: var(--radius-md);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
          z-index: 100;
        }

        /* Delete modal overlay */
        .delete-modal-overlay {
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
          z-index: 10000;
        }

        .delete-modal-card {
          width: 380px;
          max-width: 90%;
          padding: 28px !important;
        }

        .delete-modal-card h3 {
          font-size: 1.15rem;
          color: var(--text-primary);
          margin-bottom: 8px;
        }

        .delete-modal-card p {
          font-size: 0.8rem;
          color: var(--text-secondary);
          line-height: 1.5;
        }

        .delete-modal-actions {
          display: flex;
          justify-content: flex-end;
          gap: 12px;
        }

        .delete-modal-actions button {
          padding: 8px 16px !important;
          font-size: 0.8rem !important;
        }

        .mt-5 {
          margin-top: 32px;
        }

        @media (max-width: 768px) {
          .settings-layout {
            flex-direction: column;
          }
          .settings-sidebar {
            width: 100%;
            border-right: none;
            border-bottom: 1px solid var(--border-color);
            padding: 16px;
            flex-direction: row;
            overflow-x: auto;
          }
          .settings-nav-btn {
            white-space: nowrap;
          }
          .settings-form-grid {
            grid-template-columns: 1fr;
          }
          .save-floating-container {
            position: relative;
            bottom: auto;
            right: auto;
            margin-top: 24px;
            display: flex;
            justify-content: flex-end;
          }
          .settings-toast-alert {
            position: fixed;
            bottom: 16px;
            left: 16px;
            right: 16px;
            justify-content: center;
          }
          .danger-content {
            flex-direction: column;
            align-items: flex-start;
          }
        }
      `}} />
    </div>
  );
}
