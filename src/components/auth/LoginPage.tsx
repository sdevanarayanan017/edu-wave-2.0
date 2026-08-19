'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import {
  BrainCircuit,
  Lock,
  User as UserIcon,
  Eye,
  EyeOff,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  GraduationCap,
  Briefcase,
  Layers,
  AlertCircle,
  Sun,
  Moon,
} from 'lucide-react';
import { ForgotPasswordModal } from './ForgotPasswordModal';

export const LoginPage: React.FC = () => {
  const { login } = useApp();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isForgotOpen, setForgotOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
    if (!isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    if (!identifier.trim() || !password.trim()) {
      setErrorMessage('Please enter both your User ID / Email and Password.');
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      const res = login(identifier, password);
      setIsLoading(false);
      if (!res.success) {
        setErrorMessage(res.message);
      }
    }, 400);
  };

  const handleQuickFill = (id: string, pass: string) => {
    setIdentifier(id);
    setPassword(pass);
    setErrorMessage('');
  };

  return (
    <div className="min-h-screen bg-[#F5EFE6] dark:bg-[#1A1410] flex flex-col justify-between text-[#2B201A] dark:text-[#FAF7F2] relative overflow-hidden transition-colors selection:bg-[#A65D3C] selection:text-white">
      
      {/* Subtle Warm Ambient Glows */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-[#A65D3C]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 -right-40 w-96 h-96 bg-[#C49A45]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 left-1/3 w-96 h-96 bg-[#5E7A5E]/10 rounded-full blur-3xl pointer-events-none" />

      {/* Top Bar */}
      <header className="relative z-10 w-full max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#A65D3C] flex items-center justify-center text-[#FAF7F2] shadow-md shadow-[#A65D3C]/25 font-black">
            <BrainCircuit className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-black tracking-tight text-[#2B201A] dark:text-[#FAF7F2]">
                Edu<span className="text-[#A65D3C]">Wave</span>
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#F2E8DF] dark:bg-[#3D3128] text-[#A65D3C] dark:text-[#E8A585] border border-[#E0D0C2] dark:border-[#523F34]">
                Plan • Balance • Breathe
              </span>
            </div>
            <span className="block text-xs text-[#786C64] dark:text-[#A89B91] font-medium">
              Academic Intelligence Platform
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={toggleTheme}
            className="p-2.5 rounded-2xl bg-[#FAF7F2] dark:bg-[#241C18] hover:bg-[#F2E8DF] dark:hover:bg-[#2C221D] border border-[#E8DFD3] dark:border-[#382D26] text-[#786C64] dark:text-[#A89B91] transition-colors"
            title="Toggle theme"
          >
            {isDarkMode ? <Sun className="w-4 h-4 text-[#C49A45]" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Main Login Card Area */}
      <main className="relative z-10 w-full max-w-md mx-auto px-6 py-4 flex-1 flex flex-col justify-center">
        <div className="p-8 sm:p-9 rounded-3xl bg-[#FAF7F2] dark:bg-[#241C18] border border-[#E8DFD3] dark:border-[#382D26] shadow-xl backdrop-blur-xl space-y-6">
          
          <div className="space-y-2 text-center">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#F5E5E2] dark:bg-[#3D2721] text-[#A65D3C] dark:text-[#E8A585] text-xs font-bold border border-[#E8C7BE] dark:border-[#54302B]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Institutional Sign-In</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[#2B201A] dark:text-[#FAF7F2]">
              Welcome Back
            </h1>
            <p className="text-sm text-[#786C64] dark:text-[#A89B91] max-w-sm mx-auto">
              Sign in with your academic credentials to manage tasks, schedules, and stress metrics.
            </p>
          </div>

          {errorMessage && (
            <div className="p-4 rounded-2xl bg-[#F9ECE9] dark:bg-[#38201D] border border-[#EED5D0] dark:border-[#54302B] text-xs text-[#8C3A3A] dark:text-[#E89E9E] flex items-start gap-2.5 animate-in fade-in">
              <AlertCircle className="w-4 h-4 text-[#B34B4B] shrink-0 mt-0.5" />
              <span className="leading-relaxed font-medium">{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#786C64] dark:text-[#A89B91] mb-1.5">
                User ID or Email
              </label>
              <div className="relative">
                <UserIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A89B91]" />
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="e.g. ADMIN@123, STU-4001, TCH-3001"
                  required
                  className="w-full pl-10 pr-4 py-3 text-sm bg-[#F2E8DF] dark:bg-[#2C221D] rounded-2xl border border-[#E8DFD3] dark:border-[#382D26] text-[#2B201A] dark:text-[#FAF7F2] placeholder-[#A89B91] focus:outline-none focus:ring-2 focus:ring-[#A65D3C]/40 focus:border-[#A65D3C] transition-all font-mono"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#786C64] dark:text-[#A89B91]">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setForgotOpen(true)}
                  className="text-xs font-bold text-[#A65D3C] hover:underline"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A89B91]" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  className="w-full pl-10 pr-10 py-3 text-sm bg-[#F2E8DF] dark:bg-[#2C221D] rounded-2xl border border-[#E8DFD3] dark:border-[#382D26] text-[#2B201A] dark:text-[#FAF7F2] placeholder-[#A89B91] focus:outline-none focus:ring-2 focus:ring-[#A65D3C]/40 focus:border-[#A65D3C] transition-all font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#A89B91] hover:text-[#2B201A]"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 rounded-2xl bg-[#A65D3C] hover:bg-[#8F4E31] text-[#FAF7F2] font-black text-sm shadow-lg shadow-[#A65D3C]/25 transition-all flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-50"
            >
              {isLoading ? (
                <span>Authenticating...</span>
              ) : (
                <>
                  <span>Sign In to Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick 1-Click Demo Accounts Selector */}
          <div className="pt-4 border-t border-[#E8DFD3] dark:border-[#382D26] space-y-2.5">
            <span className="block text-xs font-bold uppercase tracking-wider text-[#786C64] dark:text-[#A89B91] text-center">
              Quick 1-Click Demonstration Accounts
            </span>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleQuickFill('ADMIN@123', 'ADMIN@123')}
                className="p-3 rounded-2xl bg-[#F2E8DF] dark:bg-[#2C221D] hover:bg-[#EAE0D4] dark:hover:bg-[#382D26] border border-[#E8DFD3] dark:border-[#382D26] text-left transition-all group"
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#2B201A] dark:text-[#FAF7F2] group-hover:text-[#A65D3C]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#A65D3C]" />
                  <span>Admin</span>
                </div>
                <span className="text-[11px] font-mono text-[#786C64] dark:text-[#A89B91]">ADMIN@123</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickFill('HOD-2001', 'password123')}
                className="p-3 rounded-2xl bg-[#F2E8DF] dark:bg-[#2C221D] hover:bg-[#EAE0D4] dark:hover:bg-[#382D26] border border-[#E8DFD3] dark:border-[#382D26] text-left transition-all group"
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#2B201A] dark:text-[#FAF7F2] group-hover:text-[#A65D3C]">
                  <Briefcase className="w-3.5 h-3.5 text-[#C49A45]" />
                  <span>HOD Head</span>
                </div>
                <span className="text-[11px] font-mono text-[#786C64] dark:text-[#A89B91]">HOD-2001</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickFill('TCH-3001', 'password123')}
                className="p-3 rounded-2xl bg-[#F2E8DF] dark:bg-[#2C221D] hover:bg-[#EAE0D4] dark:hover:bg-[#382D26] border border-[#E8DFD3] dark:border-[#382D26] text-left transition-all group"
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#2B201A] dark:text-[#FAF7F2] group-hover:text-[#A65D3C]">
                  <Layers className="w-3.5 h-3.5 text-[#4E7A5A]" />
                  <span>Teacher</span>
                </div>
                <span className="text-[11px] font-mono text-[#786C64] dark:text-[#A89B91]">TCH-3001</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickFill('STU-4001', 'password123')}
                className="p-3 rounded-2xl bg-[#F2E8DF] dark:bg-[#2C221D] hover:bg-[#EAE0D4] dark:hover:bg-[#382D26] border border-[#E8DFD3] dark:border-[#382D26] text-left transition-all group"
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#2B201A] dark:text-[#FAF7F2] group-hover:text-[#A65D3C]">
                  <GraduationCap className="w-3.5 h-3.5 text-[#A65D3C]" />
                  <span>Student</span>
                </div>
                <span className="text-[11px] font-mono text-[#786C64] dark:text-[#A89B91]">STU-4001</span>
              </button>
            </div>
          </div>

        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 w-full max-w-7xl mx-auto px-6 py-6 text-center text-xs text-[#786C64] dark:text-[#A89B91]">
        EDU-WAVE • Academic Workload Intelligence & Multi-Role Balance System
      </footer>

      {/* Forgot Password Modal */}
      <ForgotPasswordModal
        isOpen={isForgotOpen}
        onClose={() => setForgotOpen(false)}
      />

    </div>
  );
};
