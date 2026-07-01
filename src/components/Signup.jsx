import React, { useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

export default function Signup({ onSwitchToLogin, onClose }) {
  const { signup, googleLogin, loading, authError, clearError } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});

  // Password strength checks
  const [strengthChecks, setStrengthChecks] = useState({
    length: false,
    hasLetter: false,
    hasNumber: false,
  });

  useEffect(() => {
    setStrengthChecks({
      length: password.length >= 8,
      hasLetter: /[a-zA-Z]/.test(password),
      hasNumber: /\d/.test(password),
    });
  }, [password]);

  const getStrengthPercent = () => {
    let count = 0;
    if (strengthChecks.length) count++;
    if (strengthChecks.hasLetter) count++;
    if (strengthChecks.hasNumber) count++;
    return (count / 3) * 100;
  };

  const getStrengthLabel = () => {
    const pct = getStrengthPercent();
    if (pct === 0) return { label: 'Empty', color: 'transparent', bg: 'bg-transparent' };
    if (pct <= 33) return { label: 'Weak', color: '#ef4444', bg: 'bg-red-500' };
    if (pct <= 66) return { label: 'Medium', color: '#f59e0b', bg: 'bg-amber-500' };
    return { label: 'Strong', color: '#10b981', bg: 'bg-emerald-500' };
  };

  const validateForm = () => {
    const tempErrors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!name.trim()) {
      tempErrors.name = "Full name is required.";
    }

    if (!email) {
      tempErrors.email = "Email address is required.";
    } else if (!emailRegex.test(email)) {
      tempErrors.email = "Please enter a valid email address.";
    }

    if (!password) {
      tempErrors.password = "Password is required.";
    } else {
      if (!strengthChecks.length) {
        tempErrors.password = "Password must be at least 8 characters.";
      } else if (!strengthChecks.hasLetter || !strengthChecks.hasNumber) {
        tempErrors.password = "Password must contain letters and numbers.";
      }
    }

    if (password !== confirmPassword) {
      tempErrors.confirmPassword = "Passwords do not match.";
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleInputChange = (field, value) => {
    clearError();
    if (field === 'name') {
      setName(value);
      if (errors.name) setErrors(prev => ({ ...prev, name: '' }));
    } else if (field === 'email') {
      setEmail(value);
      if (errors.email) setErrors(prev => ({ ...prev, email: '' }));
    } else if (field === 'password') {
      setPassword(value);
      if (errors.password) setErrors(prev => ({ ...prev, password: '' }));
    } else if (field === 'confirmPassword') {
      setConfirmPassword(value);
      if (errors.confirmPassword) setErrors(prev => ({ ...prev, confirmPassword: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const result = await signup(name.trim(), email, password);
    if (result.success && onClose) {
      onClose();
    }
  };

  const handleGoogleSignup = async () => {
    const result = await googleLogin();
    if (result.success && onClose) {
      onClose();
    }
  };

  const strengthDetails = getStrengthLabel();

  return (
    <div className="flex flex-col animate-fade-in">
      
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-white mb-1.5 tracking-tight">Create Account</h2>
        <p className="text-xs text-slate-400 leading-relaxed">Join Fabulous AI to access your personalized learning suite.</p>
      </div>

      {/* Global Error Banner */}
      {authError && (
        <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium p-3 rounded-lg mb-4">
          <svg className="stroke-current shrink-0" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" strokeWidth="2.5">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <span>{authError}</span>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        
        {/* Full Name */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-slate-400" htmlFor="signup-name">Full Name</label>
          <div className="relative flex items-center">
            <span className="absolute left-3.5 text-slate-500 pointer-events-none flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </span>
            <input 
              id="signup-name"
              type="text" 
              placeholder="Alex Mercer" 
              className={`w-full pl-10 pr-4 py-2.5 bg-white/5 border ${errors.name ? 'border-red-500 focus:ring-red-500/10' : 'border-white/10 focus:border-purple-500 focus:ring-purple-500/10'} rounded-lg text-sm text-white placeholder-slate-500 focus:bg-white/10 focus:ring-4 outline-none transition-all duration-200`}
              value={name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              disabled={loading}
            />
          </div>
          {errors.name && <span className="text-[11px] text-red-400 font-medium mt-0.5">{errors.name}</span>}
        </div>

        {/* Email */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-slate-400" htmlFor="signup-email">Email Address</label>
          <div className="relative flex items-center">
            <span className="absolute left-3.5 text-slate-500 pointer-events-none flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                <polyline points="22,6 12,13 2,6" />
              </svg>
            </span>
            <input 
              id="signup-email"
              type="email" 
              placeholder="alex@college.edu" 
              className={`w-full pl-10 pr-4 py-2.5 bg-white/5 border ${errors.email ? 'border-red-500 focus:ring-red-500/10' : 'border-white/10 focus:border-purple-500 focus:ring-purple-500/10'} rounded-lg text-sm text-white placeholder-slate-500 focus:bg-white/10 focus:ring-4 outline-none transition-all duration-200`}
              value={email}
              onChange={(e) => handleInputChange('email', e.target.value)}
              disabled={loading}
            />
          </div>
          {errors.email && <span className="text-[11px] text-red-400 font-medium mt-0.5">{errors.email}</span>}
        </div>

        {/* Password */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-slate-400" htmlFor="signup-password">Password</label>
          <div className="relative flex items-center">
            <span className="absolute left-3.5 text-slate-500 pointer-events-none flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            </span>
            <input 
              id="signup-password"
              type={showPassword ? "text" : "password"} 
              placeholder="••••••••" 
              className={`w-full pl-10 pr-10 py-2.5 bg-white/5 border ${errors.password ? 'border-red-500 focus:ring-red-500/10' : 'border-white/10 focus:border-purple-500 focus:ring-purple-500/10'} rounded-lg text-sm text-white placeholder-slate-500 focus:bg-white/10 focus:ring-4 outline-none transition-all duration-200`}
              value={password}
              onChange={(e) => handleInputChange('password', e.target.value)}
              disabled={loading}
            />
            <button 
              type="button" 
              className="absolute right-3.5 text-slate-500 hover:text-white cursor-pointer transition-colors duration-150 flex items-center"
              onClick={() => setShowPassword(!showPassword)}
              tabIndex="-1"
            >
              {showPassword ? (
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                  <line x1="1" y1="1" x2="23" y2="23" />
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              )}
            </button>
          </div>
          
          {/* Password Strength Meter */}
          {password && (
            <div className="mt-2.5 p-3 bg-white/5 border border-white/5 rounded-lg flex flex-col gap-2">
              <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-300 ${strengthDetails.bg}`} 
                  style={{ width: `${getStrengthPercent()}%` }}
                ></div>
              </div>
              <div>
                <span className="text-[11px] text-slate-400">
                  Password Strength: <strong style={{ color: strengthDetails.color }}>{strengthDetails.label}</strong>
                </span>
              </div>
              <ul className="list-none flex flex-col gap-1 pl-0">
                <li className={`text-[10px] flex items-center gap-1.5 transition-colors duration-150 ${strengthChecks.length ? 'text-white' : 'text-slate-500'}`}>
                  <span className={`font-bold ${strengthChecks.length ? 'text-emerald-500' : 'text-slate-500'}`}>✓</span> Minimum 8 characters
                </li>
                <li className={`text-[10px] flex items-center gap-1.5 transition-colors duration-150 ${strengthChecks.hasLetter ? 'text-white' : 'text-slate-500'}`}>
                  <span className={`font-bold ${strengthChecks.hasLetter ? 'text-emerald-500' : 'text-slate-500'}`}>✓</span> Contains at least one letter
                </li>
                <li className={`text-[10px] flex items-center gap-1.5 transition-colors duration-150 ${strengthChecks.hasNumber ? 'text-white' : 'text-slate-500'}`}>
                  <span className={`font-bold ${strengthChecks.hasNumber ? 'text-emerald-500' : 'text-slate-500'}`}>✓</span> Contains at least one number
                </li>
              </ul>
            </div>
          )}
          {errors.password && <span className="text-[11px] text-red-400 font-medium mt-0.5">{errors.password}</span>}
        </div>

        {/* Confirm Password */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-slate-400" htmlFor="signup-confirm-password">Confirm Password</label>
          <div className="relative flex items-center">
            <span className="absolute left-3.5 text-slate-500 pointer-events-none flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            </span>
            <input 
              id="signup-confirm-password"
              type="password" 
              placeholder="••••••••" 
              className={`w-full pl-10 pr-4 py-2.5 bg-white/5 border ${errors.confirmPassword ? 'border-red-500 focus:ring-red-500/10' : 'border-white/10 focus:border-purple-500 focus:ring-purple-500/10'} rounded-lg text-sm text-white placeholder-slate-500 focus:bg-white/10 focus:ring-4 outline-none transition-all duration-200`}
              value={confirmPassword}
              onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
              disabled={loading}
            />
          </div>
          {errors.confirmPassword && <span className="text-[11px] text-red-400 font-medium mt-0.5">{errors.confirmPassword}</span>}
        </div>

        {/* Submit */}
        <button 
          type="submit" 
          className="w-full bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-white font-semibold py-2.5 px-4 rounded-lg shadow-lg hover:shadow-xl hover:shadow-indigo-500/20 active:translate-y-[1px] transition-all duration-150 flex items-center justify-center gap-2"
          disabled={loading}
        >
          {loading ? (
            <>
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
              <span>Creating Account...</span>
            </>
          ) : (
            'Sign Up'
          )}
        </button>
      </form>

      {/* Divider */}
      <div className="flex items-center text-center text-[10px] text-slate-500 uppercase tracking-wider my-5 before:content-[''] before:flex-1 before:border-b before:border-white/5 before:mr-2.5 after:content-[''] after:flex-1 after:border-b after:border-white/5 after:ml-2.5">
        <span>or signup with</span>
      </div>

      {/* Google button */}
      <button 
        type="button" 
        className="w-full bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 text-white font-semibold py-2.5 px-4 rounded-lg text-sm transition-all duration-150 flex items-center justify-center gap-2.5 cursor-pointer"
        onClick={handleGoogleSignup}
        disabled={loading}
      >
        <svg viewBox="0 0 24 24" width="18" height="18" xmlns="http://www.w3.org/2000/svg">
          <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
          <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
          <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
          <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
        </svg>
        <span>Sign up with Google</span>
      </button>

      {/* Switch to Login */}
      <div className="mt-6 pt-4 border-t border-white/5 text-center text-xs text-slate-400">
        <span>Already have an account?</span>
        <button type="button" className="text-indigo-400 hover:text-indigo-300 font-bold ml-1 hover:underline" onClick={onSwitchToLogin}>
          Log In
        </button>
      </div>
    </div>
  );
}
