'use client';

import React from 'react';
import { useApp } from '@/context/AppContext';
import {
  LayoutDashboard,
  Calendar,
  BookOpen,
  FolderGit2,
  Sliders,
  ShieldCheck,
  Building2,
  Users,
  KeyRound,
  FileSpreadsheet,
  Activity,
  CalendarRange,
  GraduationCap,
  Sparkles,
  Layers,
  HeartHandshake,
  Bot,
  Briefcase,
  Timer,
  Bell,
  CheckCircle2,
  BarChart3,
  TrendingUp,
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  isOpen,
  setIsOpen,
}) => {
  const { currentUser, studentStressResult, setSocraticDrawerOpen, setRetakeQuizOpen } = useApp();
  const role = currentUser?.role || 'student';

  const navConfig = {
    student: [
      { id: 'overview', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
      { id: 'assignments', label: 'My Tasks', icon: <CheckCircle2 className="w-4 h-4" /> },
      { id: 'calendar', label: 'Calendar', icon: <Calendar className="w-4 h-4" /> },
      { id: 'projects', label: 'Project Hub', icon: <FolderGit2 className="w-4 h-4" /> },
      { id: 'events', label: 'Event Organizers', icon: <HeartHandshake className="w-4 h-4" /> },
      { id: 'diagnostics', label: 'My Profile', icon: <Sliders className="w-4 h-4" /> },
    ],
    teacher: [
      { id: 'overview', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
      { id: 'cross-calendar', label: 'Cross-Subject Calendar', icon: <CalendarRange className="w-4 h-4" /> },
      { id: 'student-timetable', label: 'Student Timetable', icon: <GraduationCap className="w-4 h-4" /> },
      { id: 'analytics', label: 'Student Analytics', icon: <Activity className="w-4 h-4" /> },
      { id: 'assignments', label: 'AI Assignment Creator', icon: <Sparkles className="w-4 h-4 text-amber-400" /> },
      { id: 'knowledge', label: 'Course Knowledge Base', icon: <BookOpen className="w-4 h-4" /> },
      { id: 'projects', label: 'Project Oversight', icon: <FolderGit2 className="w-4 h-4" /> },
      { id: 'events', label: 'Event Organizers', icon: <HeartHandshake className="w-4 h-4" /> },
    ],
    hod: [
      { id: 'overview', label: 'Department Heatmap', icon: <Activity className="w-4 h-4" /> },
      { id: 'analytics', label: 'Workload Analytics', icon: <BarChart3 className="w-4 h-4" /> },
      { id: 'performance', label: 'Performance Analytics', icon: <TrendingUp className="w-4 h-4" /> },
      { id: 'events', label: 'Official Event Planner', icon: <Calendar className="w-4 h-4" /> },
      { id: 'volunteers', label: 'Event Organizers', icon: <HeartHandshake className="w-4 h-4" /> },
    ],
    admin: [
      { id: 'overview', label: 'Overview & Metrics', icon: <LayoutDashboard className="w-4 h-4" /> },
      { id: 'students', label: 'Students Directory', icon: <GraduationCap className="w-4 h-4" /> },
      { id: 'teachers', label: 'Faculty Allocation', icon: <Users className="w-4 h-4" /> },
      { id: 'hods', label: 'Department Heads (HOD)', icon: <Briefcase className="w-4 h-4" /> },
      { id: 'departments', label: 'Academic Departments', icon: <Building2 className="w-4 h-4" /> },
      { id: 'subjects', label: 'Subjects & Classes', icon: <BookOpen className="w-4 h-4" /> },
      { id: 'audit', label: 'Audit Logs & WhatsApp', icon: <ShieldCheck className="w-4 h-4" /> },
    ],
  };

  const navItems = navConfig[role] || navConfig.student;

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-30 md:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed md:sticky top-0 left-0 z-30 h-screen w-64 bg-[#261E19] text-[#E8DFD8] border-r border-[#382D26] flex flex-col justify-between p-4 transition-transform duration-300 ease-in-out md:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="space-y-6">
          
          {/* Logo & Tagline matching reference */}
          <div className="flex items-center gap-3 px-2 pt-2">
            <div className="w-10 h-10 rounded-2xl bg-[#523F34] flex items-center justify-center text-[#F5EFE6] font-black text-sm shadow-inner">
              EB
            </div>
            <div>
              <h1 className="text-sm font-black text-[#FAF7F2] tracking-tight">EduWave</h1>
              <p className="text-[11px] text-[#A89A90] font-medium tracking-wide">
                Plan • Balance • Breathe
              </p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1.5 pt-2">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all ${
                    isActive
                      ? 'bg-[#3D3128] text-[#FAF7F2] shadow-sm ring-1 ring-[#523F34]'
                      : 'text-[#B8ACA2] hover:text-[#FAF7F2] hover:bg-[#332821]'
                  }`}
                >
                  <span className={isActive ? 'text-[#D98A6C]' : 'text-[#8C7D73]'}>
                    {item.icon}
                  </span>
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Floating Quick Action Footer */}
        <div className="pt-4 border-t border-[#382D26] space-y-3">
          
          {/* User persona mini tile */}
          <div className="p-2.5 rounded-2xl bg-[#332821] border border-[#42342B] flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl overflow-hidden bg-[#523F34] shrink-0">
              <img
                src={currentUser?.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
                alt="User"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-[#FAF7F2] truncate">
                {currentUser?.full_name || 'Alex Chen'}
              </p>
              <p className="text-[10px] text-[#A89A90] uppercase font-semibold">
                {role} • {currentUser?.unique_id || 'STU2024001'}
              </p>
            </div>
          </div>

          {/* Socratic Chatbot Trigger */}
          <button
            onClick={() => setSocraticDrawerOpen(true)}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-2xl bg-[#A65D3C] hover:bg-[#8F4E31] text-[#FAF7F2] text-xs font-extrabold shadow-md transition-all active:scale-95"
          >
            <Bot className="w-4 h-4" />
            <span>Ask Socratic AI</span>
          </button>
        </div>

      </aside>
    </>
  );
};
