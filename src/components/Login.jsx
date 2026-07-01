import React, { useState } from 'react';
import { useAuth } from './AuthContext';

export default function Login({ onSwitchToSignup, onSwitchToForgot, onClose }) {
  const { login, googleLogin, loading, authError, clearError } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});

  // Real-time validation helper
  const validateForm = () => {
    const tempErrors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (!email) {
      tempErrors.email = "Email address is required.";
    } else if (!emailRegex.test(email)) {
      tempErrors.email = "Please enter a valid email address.";
    }
    
    if (!password) {
      tempErrors.password = "Password is required.";
    } else if (password.length < 8) {
      tempErrors.password = "Password must be at least 8 characters.";
    }
    
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleInputChange = (field, value) => {
    clearError();
    if (field === 'email') {
      setEmail(value);
      if (errors.email) {
        setErrors(prev => ({ ...prev, email: '' }));
      }
    } else {
      setPassword(value);
      if (errors.password) {
        setErrors(prev => ({ ...prev, password: '' }));
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    
    const result = await login(email, password, rememberMe);
    if (result.success && onClose) {
      onClose();
    }
  };

  const handleGoogleLogin = async () => {
    const result = await googleLogin();
    if (result.success && onClose) {
      onClose();
    }
  };

  return (
    <div className="flex flex-col">
      
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-white mb-1.5 tracking-tight">Welcome Back</h2>
        <p className="text-xs text-slate-400 leading-relaxed">Sign in to resume your high-performance learning block.</p>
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
        
        {/* Email field */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-slate-400" htmlFor="login-email">Email Address</label>
          <div className="relative flex items-center">
            <span className="absolute left-3.5 text-slate-500 pointer-events-none flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                <polyline points="22,6 12,13 2,6" />
              </svg>
            </span>
            <input 
              id="login-email"
              type="email" 
              placeholder="student@school.edu" 
              className={`w-full pl-10 pr-4 py-2.5 bg-white/5 border ${errors.email ? 'border-red-500 focus:ring-red-500/10' : 'border-white/10 focus:border-indigo-500 focus:ring-indigo-500/10'} rounded-lg text-sm text-white placeholder-slate-500 focus:bg-white/10 focus:ring-4 outline-none transition-all duration-200`}
              value={email}
              onChange={(e) => handleInputChange('email', e.target.value)}
              disabled={loading}
            />
          </div>
          {errors.email && <span className="text-[11px] text-red-400 font-medium mt-0.5">{errors.email}</span>}
        </div>

        {/* Password field */}
        <div className="flex flex-col gap-1.5">
          <div className="flex justify-between items-center">
            <label className="text-xs font-semibold text-slate-400" htmlFor="login-password">Password</label>
            <button 
              type="button" 
              className="text-slate-500 hover:text-indigo-400 text-xs font-semibold hover:underline" 
              onClick={onSwitchToForgot}
              tabIndex="-1"
            >
              Forgot Password?
            </button>
          </div>
          <div className="relative flex items-center">
            <span className="absolute left-3.5 text-slate-500 pointer-events-none flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            </span>
            <input 
              id="login-password"
              type={showPassword ? "text" : "password"} 
              placeholder="••••••••" 
              className={`w-full pl-10 pr-10 py-2.5 bg-white/5 border ${errors.password ? 'border-red-500 focus:ring-red-500/10' : 'border-white/10 focus:border-indigo-500 focus:ring-indigo-500/10'} rounded-lg text-sm text-white placeholder-slate-500 focus:bg-white/10 focus:ring-4 outline-none transition-all duration-200`}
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
          {errors.password && <span className="text-[11px] text-red-400 font-medium mt-0.5">{errors.password}</span>}
        </div>

        {/* Remember Me Option */}
        <div className="flex items-center mt-1">
          <label className="flex items-center gap-2.5 cursor-pointer select-none">
            <input 
              type="checkbox" 
              className="w-4 h-4 rounded bg-white/5 border-white/10 text-indigo-500 focus:ring-indigo-500/20 focus:ring-offset-0 cursor-pointer"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              disabled={loading}
            />
            <span className="text-xs text-slate-400">Remember Me</span>
          </label>
        </div>

        {/* Submit button */}
        <button 
          type="submit" 
          className="w-full bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-white font-semibold py-2.5 px-4 rounded-lg shadow-lg hover:shadow-xl hover:shadow-indigo-500/20 active:translate-y-[1px] transition-all duration-150 flex items-center justify-center gap-2"
          disabled={loading}
        >
          {loading ? (
            <>
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
              <span>Signing In...</span>
            </>
          ) : (
            'Log In'
          )}
        </button>
      </form>

      {/* Divider */}
      <div className="flex items-center text-center text-[10px] text-slate-500 uppercase tracking-wider my-5 before:content-[''] before:flex-1 before:border-b before:border-white/5 before:mr-2.5 after:content-[''] after:flex-1 after:border-b after:border-white/5 after:ml-2.5">
        <span>or continue with</span>
      </div>

      {/* Google button */}
      <button 
        type="button" 
        className="w-full bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 text-white font-semibold py-2.5 px-4 rounded-lg text-sm transition-all duration-150 flex items-center justify-center gap-2.5 cursor-pointer"
        onClick={handleGoogleLogin}
        disabled={loading}
      >
        <svg viewBox="0 0 24 24" width="18" height="18" xmlns="http://www.w3.org/2000/svg">
          <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
          <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
          <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
          <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
        </svg>
        <span>Sign in with Google</span>
      </button>

      {/* Switch to Signup */}
      <div className="mt-6 pt-4 border-t border-white/5 text-center text-xs text-slate-400">
        <span>Don't have an account?</span>
        <button type="button" className="text-indigo-400 hover:text-indigo-300 font-bold ml-1 hover:underline" onClick={onSwitchToSignup}>
          Sign Up
        </button>
      </div>
    </div>
  );
}
