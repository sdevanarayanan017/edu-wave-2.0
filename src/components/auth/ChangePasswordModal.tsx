'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Lock, Eye, EyeOff, CheckCircle2, AlertCircle, X, KeyRound } from 'lucide-react';

interface ChangePasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ChangePasswordModal: React.FC<ChangePasswordModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { currentUser, changePassword } = useApp();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen || !currentUser) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!currentPassword) {
      setErrorMsg('Please enter your current password.');
      return;
    }

    if (newPassword.length < 6) {
      setErrorMsg('New password must contain at least 6 characters.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMsg('New passwords do not match. Please re-check.');
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      const res = changePassword(newPassword);
      setIsLoading(false);
      if (res.success) {
        setSuccessMsg('Your password has been changed successfully!');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setTimeout(() => {
          onClose();
        }, 1500);
      } else {
        setErrorMsg(res.message || 'Failed to update password.');
      }
    }, 400);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#261E19]/70 backdrop-blur-md animate-in fade-in">
      <div className="w-full max-w-md bg-[#FAF7F2] dark:bg-[#241C18] rounded-3xl p-6 sm:p-7 shadow-2xl border border-[#E8DFD3] dark:border-[#382D26] space-y-5">
        
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#F5E5E2] dark:bg-[#3D2721] text-[#A65D3C] flex items-center justify-center">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-[#2B201A] dark:text-[#FAF7F2]">
                Change Password
              </h3>
              <p className="text-xs text-[#786C64] dark:text-[#A89B91]">
                Update your account security credentials
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-[#F2E8DF] dark:hover:bg-[#2C221D] text-[#786C64] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Alerts */}
        {errorMsg && (
          <div className="p-3.5 rounded-2xl bg-[#F9ECE9] dark:bg-[#38201D] border border-[#EED5D0] dark:border-[#54302B] text-xs text-[#8C3A3A] dark:text-[#E89E9E] flex items-start gap-2.5 animate-in fade-in">
            <AlertCircle className="w-4 h-4 text-[#B34B4B] shrink-0 mt-0.5" />
            <span className="leading-relaxed font-medium">{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-3.5 rounded-2xl bg-[#EAF0E8] dark:bg-[#26382B] border border-[#D0DFCE] dark:border-[#38523E] text-xs text-[#3E6E4A] dark:text-[#88C496] flex items-start gap-2.5 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-[#5E7A5E] shrink-0 mt-0.5" />
            <span className="leading-relaxed font-bold">{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Current Password */}
          <div>
            <label className="block text-xs font-bold text-[#786C64] dark:text-[#A89B91] uppercase tracking-wider mb-1.5">
              Current Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A89B91]" />
              <input
                type={showCurrent ? 'text' : 'password'}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
                required
                className="w-full pl-10 pr-10 py-2.5 text-xs bg-[#F2E8DF] dark:bg-[#2C221D] rounded-xl border border-[#E8DFD3] dark:border-[#382D26] text-[#2B201A] dark:text-[#FAF7F2] focus:outline-none focus:ring-1 focus:ring-[#A65D3C]"
              />
              <button
                type="button"
                onClick={() => setShowCurrent(!showCurrent)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#A89B91] hover:text-[#2B201A]"
              >
                {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* New Password */}
          <div>
            <label className="block text-xs font-bold text-[#786C64] dark:text-[#A89B91] uppercase tracking-wider mb-1.5">
              New Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A89B91]" />
              <input
                type={showNew ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 6 characters"
                required
                minLength={6}
                className="w-full pl-10 pr-10 py-2.5 text-xs bg-[#F2E8DF] dark:bg-[#2C221D] rounded-xl border border-[#E8DFD3] dark:border-[#382D26] text-[#2B201A] dark:text-[#FAF7F2] focus:outline-none focus:ring-1 focus:ring-[#A65D3C]"
              />
              <button
                type="button"
                onClick={() => setShowNew(!showNew)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#A89B91] hover:text-[#2B201A]"
              >
                {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block text-xs font-bold text-[#786C64] dark:text-[#A89B91] uppercase tracking-wider mb-1.5">
              Confirm New Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A89B91]" />
              <input
                type={showConfirm ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-type new password"
                required
                className="w-full pl-10 pr-10 py-2.5 text-xs bg-[#F2E8DF] dark:bg-[#2C221D] rounded-xl border border-[#E8DFD3] dark:border-[#382D26] text-[#2B201A] dark:text-[#FAF7F2] focus:outline-none focus:ring-1 focus:ring-[#A65D3C]"
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#A89B91] hover:text-[#2B201A]"
              >
                {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-[#786C64] hover:text-[#2B201A]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-5 py-2.5 rounded-xl bg-[#A65D3C] hover:bg-[#8F4E31] text-[#FAF7F2] text-xs font-bold shadow-md shadow-[#A65D3C]/20 transition-all disabled:opacity-50"
            >
              {isLoading ? 'Updating...' : 'Save New Password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
