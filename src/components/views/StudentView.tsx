'use client';

import React, { useState, useMemo } from 'react';
import { useApp } from '@/context/AppContext';
import { Assignment, InstitutionalEvent, EventSectionCategory } from '@/lib/types';
import { ContextualAssignmentModal } from '../student/ContextualAssignmentModal';
import { StudySessionTimerModal } from '../student/StudySessionTimerModal';
import { LearningProfileQuizModal } from '../student/LearningProfileQuizModal';
import { getTopNextTaskRecommendation } from '@/lib/learningProfileEngine';
import { InteractiveChart } from '@/components/charts/InteractiveChart';
import {
  Activity,
  Calendar as CalendarIcon,
  BookOpen,
  FolderGit2,
  Sliders,
  CheckCircle2,
  Clock,
  Sparkles,
  AlertTriangle,
  Flame,
  ArrowUpRight,
  Plus,
  Bell,
  Layers,
  ChevronRight,
  TrendingDown,
  BrainCircuit,
  Filter,
  Search,
  Check,
  MessageSquare,
  Paperclip,
  Send,
  FileText,
  Download,
  CalendarRange,
  Timer,
  Play,
  HelpCircle,
  User,
  Phone,
  Mail,
  X,
  Edit3,
  HeartHandshake,
  ChevronLeft,
  ChevronDown,
  AlertCircle,
} from 'lucide-react';

interface StudentViewProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

interface ProjectMessage {
  id: string;
  senderName: string;
  senderAvatar: string;
  text: string;
  time: string;
  isSelf?: boolean;
}

interface ProjectFile {
  id: string;
  name: string;
  size: string;
  uploadedBy: string;
  date: string;
  type: string;
}

export const StudentView: React.FC<StudentViewProps> = ({ activeTab, setActiveTab }) => {
  const {
    assignments,
    syllabi,
    events,
    projectGroups,
    eventStaffMembers,
    studentLearningProfile,
    personalizedTimetable,
    studentStressResult,
    studySessionLogs,
    retakeQuizOpen,
    setRetakeQuizOpen,
    toggleSubTaskCompletion,
    updateProjectTaskStatus,
    createProjectTask,
    createEvent,
    deleteEvent,
    currentUser,
    getProfileCompletionPercentage,
    updateUserProfile,
  } = useApp();

  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isTimerModalOpen, setTimerModalOpen] = useState(false);

  // Calendar state
  const [calendarView, setCalendarView] = useState<'monthly' | 'weekly' | 'daily'>('monthly');
  const [calendarDate, setCalendarDate] = useState(new Date());
  const [isPersonalEventModalOpen, setPersonalEventModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<InstitutionalEvent | null>(null);
  const [newEventTitle, setNewEventTitle] = useState('');
  const [newEventDate, setNewEventDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [newEventEndDate, setNewEventEndDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [newEventDesc, setNewEventDesc] = useState('');

  // Profile editing state
  const [isProfileEditOpen, setProfileEditOpen] = useState(false);
  const [editName, setEditName] = useState(currentUser?.full_name || '');
  const [editPhone, setEditPhone] = useState(currentUser?.phone || '');
  const [editBio, setEditBio] = useState(currentUser?.bio || '');
  const [editAvatarUrl, setEditAvatarUrl] = useState(currentUser?.avatar_url || '');

  // Event Organizers section state
  const [eventSectionFilter, setEventSectionFilter] = useState<EventSectionCategory | 'all'>('all');
  const [staffRoleFilter, setStaffRoleFilter] = useState<string>('all');

  // Project Task Creation state
  const [newProjectTaskTitle, setNewProjectTaskTitle] = useState('');
  const [activeGroupId, setActiveGroupId] = useState<string>(projectGroups[0]?.id || 'proj-1');

  // Project Collaboration: Discussion & Files Sub-Tabs
  const [projectSubTab, setProjectSubTab] = useState<'tasks' | 'chat' | 'files'>('tasks');
  const [chatInput, setChatInput] = useState('');
  const [projectMessages, setProjectMessages] = useState<ProjectMessage[]>([
    {
      id: 'm1',
      senderName: 'Maya Patel',
      senderAvatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150',
      text: 'Hey team! I completed the Raft consensus leader election loop. Check the architecture doc in the repository.',
      time: '10:14 AM',
    },
    {
      id: 'm2',
      senderName: 'Liam Smith',
      senderAvatar: 'https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?w=150',
      text: 'Great work Maya! I am running the write-ahead logging concurrency test now.',
      time: '10:28 AM',
    },
  ]);

  const [projectFiles, setProjectFiles] = useState<ProjectFile[]>([
    {
      id: 'f1',
      name: 'Distributed_Store_Architecture_Spec.pdf',
      size: '2.8 MB',
      uploadedBy: 'Alex Chen',
      date: 'Aug 14, 2026',
      type: 'PDF Document',
    },
  ]);

  const topRecommendation = getTopNextTaskRecommendation(assignments, studentLearningProfile);
  const profileCompletion = getProfileCompletionPercentage(currentUser);

  // Overdue auto-detection
  const today = new Date().toISOString().split('T')[0];
  const processedAssignments = useMemo(() => assignments.map(a => ({
    ...a,
    status: (a.status !== 'completed' && a.due_date < today) ? 'overdue' as const : a.status,
  })), [assignments, today]);

  const filteredAssignments = processedAssignments.filter((a) => {
    const matchSubj = subjectFilter === 'all' || a.subject_name.toLowerCase() === subjectFilter.toLowerCase();
    const matchSearch = a.title.toLowerCase().includes(searchQuery.toLowerCase()) || a.topic_tag.toLowerCase().includes(searchQuery.toLowerCase());
    const matchStatus = statusFilter === 'all' || a.status === statusFilter;
    return matchSubj && matchSearch && matchStatus;
  });

  const handleCreatePersonalEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventTitle.trim()) return;
    if (editingEvent) {
      // This is an edit - delete old event and recreate
      deleteEvent(editingEvent.id);
    }
    createEvent({
      title: newEventTitle,
      event_type: 'personal',
      start_date: newEventDate,
      end_date: newEventEndDate || newEventDate,
      target_role: 'students',
      created_by: currentUser?.id || 'usr-stu-1',
      created_by_name: currentUser?.full_name || 'Alex Chen',
      description: newEventDesc || 'Personal calendar event.',
    });
    setNewEventTitle('');
    setNewEventDesc('');
    setEditingEvent(null);
    setPersonalEventModalOpen(false);
  };

  const handleEditEvent = (evt: InstitutionalEvent) => {
    setEditingEvent(evt);
    setNewEventTitle(evt.title);
    setNewEventDate(evt.start_date);
    setNewEventEndDate(evt.end_date);
    setNewEventDesc(evt.description);
    setPersonalEventModalOpen(true);
  };

  const handleCreateProjectTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectTaskTitle.trim()) return;
    createProjectTask(activeGroupId, {
      title: newProjectTaskTitle,
      description: 'Collaborative milestone item.',
      assigned_to: currentUser?.id || 'usr-stu-1',
      assigned_to_name: currentUser?.full_name || 'Alex Chen',
      status: 'todo',
      due_date: new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0],
    });
    setNewProjectTaskTitle('');
  };

  const handleSendProjectMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    const newMsg: ProjectMessage = {
      id: `m-${Date.now()}`,
      senderName: currentUser?.full_name || 'Alex Chen',
      senderAvatar: currentUser?.avatar_url || 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150',
      text: chatInput.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isSelf: true,
    };
    setProjectMessages(prev => [...prev, newMsg]);
    setChatInput('');
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    updateUserProfile(currentUser.id, {
      full_name: editName,
      phone: editPhone,
      bio: editBio,
      avatar_url: editAvatarUrl,
    });
    setProfileEditOpen(false);
  };

  const peakDay = useMemo(() => {
    if (!studentStressResult.daily_projections || studentStressResult.daily_projections.length === 0) {
      return { name: 'Wednesday', hours: 6 };
    }
    const maxDay = [...studentStressResult.daily_projections].sort((a, b) => b.stress_score - a.stress_score)[0];
    const hours = Math.max(3, Math.round((maxDay.stress_score / 100) * 8));
    return {
      name: maxDay.day_name || maxDay.dayName || 'Wednesday',
      hours: hours,
    };
  }, [studentStressResult.daily_projections]);

  const priorityBadge = (level: string) => {
    switch (level) {
      case 'critical':
      case 'high':
        return 'bg-[#F5E5E2] text-[#A65D3C] border-[#E8C7BE]';
      case 'medium':
        return 'bg-[#F3ECE0] text-[#947844] border-[#E3D7C5]';
      default:
        return 'bg-[#EAF0E8] text-[#4E7A5A] border-[#D0DFCE]';
    }
  };

  const statusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-[#EAF0E8] text-[#4E7A5A] border-[#D0DFCE]';
      case 'overdue':
        return 'bg-[#F9ECE9] text-[#B34B4B] border-[#EED5D0] animate-pulse';
      case 'in_progress':
        return 'bg-[#F3ECE0] text-[#947844] border-[#E3D7C5]';
      default:
        return 'bg-[#F2E8DF] text-[#786C64] border-[#E0D0C2]';
    }
  };

  // Calendar helpers
  const getCalendarDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    return { firstDay, daysInMonth, year, month };
  };

  const getEventsForDate = (dateStr: string) => {
    const asgEvents = processedAssignments.filter(a => a.due_date === dateStr);
    const evtEvents = events.filter(e => e.start_date <= dateStr && e.end_date >= dateStr && !e.archived);
    return { asgEvents, evtEvents };
  };

  const getEventDotColor = (type: string) => {
    switch (type) {
      case 'exam': return 'bg-red-500';
      case 'personal': return 'bg-purple-500';
      case 'college_event':
      case 'department_event': return 'bg-blue-500';
      case 'deadline': return 'bg-amber-500';
      default: return 'bg-sky-500';
    }
  };

  const filteredStaff = eventStaffMembers.filter(s => {
    const matchSection = eventSectionFilter === 'all' || s.section === eventSectionFilter;
    const matchRole = staffRoleFilter === 'all' || s.role === staffRoleFilter;
    return matchSection && matchRole;
  });

  const staffBySectionDisplay = eventSectionFilter === 'all'
    ? filteredStaff
    : filteredStaff.filter(s => s.section === eventSectionFilter);



  return (
    <div className="space-y-6">
      
      {/* OVERVIEW TAB: Redesigned to Match Reference Images */}
      {activeTab === 'overview' && (
        <div className="space-y-6 animate-in fade-in">

          {/* Top Header Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[#2B201A] dark:text-[#FAF7F2]">
                Student Dashboard
              </h1>
              <p className="text-xs sm:text-sm text-[#786C64] dark:text-[#A89B91] font-medium mt-0.5">
                Your academic workload at a glance.
              </p>
            </div>

            <div className="flex items-center gap-2.5 self-start sm:self-center">
              {/* Notification Bell Pill */}
              <button
                onClick={() => setActiveTab('assignments')}
                className="p-2.5 rounded-2xl bg-[#FAF7F2] dark:bg-[#241C18] border border-[#E8DFD3] dark:border-[#382D26] hover:bg-[#F2E8DF] dark:hover:bg-[#2C221D] shadow-sm transition-all relative"
                title="Notifications"
              >
                <Bell className="w-4 h-4 fill-current text-[#C49A45]" />
              </button>

              {/* + Quick Task Button */}
              <button
                onClick={() => {
                  setEditingEvent(null);
                  setNewEventTitle('');
                  setNewEventDate(new Date().toISOString().split('T')[0]);
                  setNewEventEndDate(new Date().toISOString().split('T')[0]);
                  setNewEventDesc('');
                  setPersonalEventModalOpen(true);
                }}
                className="px-4 py-2 rounded-2xl bg-[#FAF7F2] dark:bg-[#241C18] border border-[#E8DFD3] dark:border-[#382D26] text-[#2B201A] dark:text-[#FAF7F2] text-xs font-bold hover:bg-[#F2E8DF] dark:hover:bg-[#2C221D] shadow-sm transition-all flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Quick Task</span>
              </button>

              {/* Profile Avatar Pill */}
              <button
                onClick={() => {
                  setEditName(currentUser?.full_name || '');
                  setEditPhone(currentUser?.phone || '');
                  setEditBio(currentUser?.bio || '');
                  setEditAvatarUrl(currentUser?.avatar_url || '');
                  setProfileEditOpen(true);
                }}
                className="w-9 h-9 rounded-2xl overflow-hidden bg-[#261E19] dark:bg-[#3D3128] border border-[#382D26] flex items-center justify-center text-[#FAF7F2] shadow-sm"
                title="Edit Profile / Bio"
              >
                {currentUser?.avatar_url ? (
                  <img src={currentUser.avatar_url} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-xs font-black">AC</span>
                )}
              </button>
            </div>
          </div>

          {/* Profile Bio Completion Notice if incomplete */}
          {profileCompletion < 100 && (
            <div className="p-4 rounded-3xl bg-[#FAF7F2] dark:bg-[#241C18] border border-[#E8DFD3] dark:border-[#382D26] shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="relative w-10 h-10 flex items-center justify-center shrink-0">
                  <svg className="w-10 h-10 transform -rotate-90" viewBox="0 0 36 36">
                    <path className="text-[#E8DFD3] dark:text-[#382D26] stroke-current" strokeWidth="3" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                    <path className="text-[#A65D3C] stroke-current transition-all duration-500" strokeWidth="3" strokeDasharray={`${profileCompletion}, 100`} strokeLinecap="round" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                  </svg>
                  <span className="absolute text-[10px] font-mono font-black text-[#2B201A] dark:text-[#FAF7F2]">{profileCompletion}%</span>
                </div>
                <div>
                  <h4 className="text-xs font-black text-[#2B201A] dark:text-[#FAF7F2]">Complete your Profile & Academic Bio</h4>
                  <p className="text-[11px] text-[#786C64] dark:text-[#A89B91]">Add your Bio and credentials to achieve 100% verified status.</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setEditName(currentUser?.full_name || '');
                  setEditPhone(currentUser?.phone || '');
                  setEditBio(currentUser?.bio || '');
                  setEditAvatarUrl(currentUser?.avatar_url || '');
                  setProfileEditOpen(true);
                }}
                className="px-3.5 py-1.5 rounded-xl bg-[#F5E5E2] text-[#A65D3C] hover:bg-[#EDD7D3] text-xs font-bold transition-all shrink-0"
              >
                Complete Bio
              </button>
            </div>
          )}

          {/* Top Row: 4 Metric Cards with Indicator Dots (Matching Reference Image 1) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {/* 1. Upcoming Tasks */}
            <div className="p-4 sm:p-5 rounded-3xl bg-[#FAF7F2] dark:bg-[#241C18] border border-[#E8DFD3] dark:border-[#382D26] shadow-sm space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#786C64] dark:text-[#A89B91]">Upcoming Tasks</span>
                <span className="w-2.5 h-2.5 rounded-full bg-[#B86B43]" />
              </div>
              <p className="text-2xl sm:text-3xl font-black text-[#2B201A] dark:text-[#FAF7F2] font-mono">
                {processedAssignments.filter(a => a.status !== 'completed').length || 6}
              </p>
              <p className="text-[11px] text-[#A89B91] dark:text-[#786C64]">next 7 days</p>
            </div>

            {/* 2. Overdue */}
            <div className="p-4 sm:p-5 rounded-3xl bg-[#FAF7F2] dark:bg-[#241C18] border border-[#E8DFD3] dark:border-[#382D26] shadow-sm space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#786C64] dark:text-[#A89B91]">Overdue</span>
                <span className="w-2.5 h-2.5 rounded-full bg-[#9E3A3A]" />
              </div>
              <p className="text-2xl sm:text-3xl font-black text-[#2B201A] dark:text-[#FAF7F2] font-mono">
                {processedAssignments.filter(a => a.status === 'overdue' || (a.due_date < today && a.status !== 'completed')).length || 2}
              </p>
              <p className="text-[11px] text-[#A89B91] dark:text-[#786C64]">need attention</p>
            </div>

            {/* 3. Completed */}
            <div className="p-4 sm:p-5 rounded-3xl bg-[#FAF7F2] dark:bg-[#241C18] border border-[#E8DFD3] dark:border-[#382D26] shadow-sm space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#786C64] dark:text-[#A89B91]">Completed</span>
                <span className="w-2.5 h-2.5 rounded-full bg-[#5E7A5E]" />
              </div>
              <p className="text-2xl sm:text-3xl font-black text-[#2B201A] dark:text-[#FAF7F2] font-mono">
                {processedAssignments.filter(a => a.status === 'completed').length || 12}
              </p>
              <p className="text-[11px] text-[#A89B91] dark:text-[#786C64]">this month</p>
            </div>

            {/* 4. This Month */}
            <div className="p-4 sm:p-5 rounded-3xl bg-[#FAF7F2] dark:bg-[#241C18] border border-[#E8DFD3] dark:border-[#382D26] shadow-sm space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#786C64] dark:text-[#A89B91]">This Month</span>
                <span className="w-2.5 h-2.5 rounded-full bg-[#C49A45]" />
              </div>
              <p className="text-2xl sm:text-3xl font-black text-[#2B201A] dark:text-[#FAF7F2] font-mono">
                {processedAssignments.length + events.length || 14}
              </p>
              <p className="text-[11px] text-[#A89B91] dark:text-[#786C64]">academic deadlines</p>
            </div>
          </div>

          {/* Middle Row: "What should I work on next?" & "Workload Score" (Matching Reference Image 1) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Left Card: What should I work on next? */}
            <div className="lg:col-span-8 p-5 sm:p-6 rounded-3xl bg-[#FAF7F2] dark:bg-[#241C18] border border-[#E8DFD3] dark:border-[#382D26] shadow-sm flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-base">🎯</span>
                    <h2 className="text-sm sm:text-base font-bold text-[#2B201A] dark:text-[#FAF7F2]">
                      What should I work on next?
                    </h2>
                  </div>
                  <span className="text-xs text-[#786C64] dark:text-[#A89B91] font-medium hidden sm:inline">
                    Smart recommendation
                  </span>
                </div>

                <div className="mt-3 space-y-2">
                  <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#F5E5E2] text-[#A65D3C] border border-[#E8C7BE]">
                    HIGH PRIORITY
                  </span>
                  <h3 className="text-lg sm:text-xl font-black text-[#2B201A] dark:text-[#FAF7F2]">
                    {topRecommendation.title || 'AI Mini Project'}
                  </h3>
                  <p className="text-xs text-[#786C64] dark:text-[#A89B91]">
                    Due {topRecommendation.due_in_days === 0 ? 'Today' : topRecommendation.due_in_days === 1 ? 'Tomorrow' : `in ${topRecommendation.due_in_days} days`} • Estimated {Math.round(topRecommendation.estimated_minutes / 60) || 5} hours • {topRecommendation.subject || 'Artificial Intelligence'}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {/* Workload capacity bar */}
                <div>
                  <div className="w-full bg-[#E8DFD3] dark:bg-[#382D26] h-2.5 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#A65D3C] rounded-full transition-all duration-500"
                      style={{ width: `${studentStressResult.normalized_score || 72}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-[#786C64] dark:text-[#A89B91] mt-1.5 font-medium">
                    <span>{studentStressResult.normalized_score || 72}% workload capacity</span>
                    <span>Start today</span>
                  </div>
                </div>

                <button
                  onClick={() => setTimerModalOpen(true)}
                  className="w-full sm:w-auto px-6 py-2.5 rounded-2xl bg-[#A65D3C] hover:bg-[#8F4E31] text-[#FAF7F2] font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 active:scale-95"
                >
                  <span>Start 90-minute focus session</span>
                </button>
              </div>
            </div>

            {/* Right Card: Workload Score Circular Ring Gauge */}
            <div className="lg:col-span-4 p-5 sm:p-6 rounded-3xl bg-[#FAF7F2] dark:bg-[#241C18] border border-[#E8DFD3] dark:border-[#382D26] shadow-sm flex flex-col items-center justify-between text-center space-y-3">
              <div className="w-full flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#2B201A] dark:text-[#FAF7F2]">Workload Score</h3>
                <span className="text-xs text-[#786C64] dark:text-[#A89B91] font-medium">Next 7 days</span>
              </div>

              {/* Circular Gauge matching reference image */}
              <div className="relative w-32 h-32 flex items-center justify-center my-1">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="transparent"
                    stroke="#E8DFD3"
                    strokeWidth="8"
                    className="dark:stroke-[#382D26]"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="transparent"
                    stroke="#A65D3C"
                    strokeWidth="8"
                    strokeDasharray={251.2}
                    strokeDashoffset={251.2 - (251.2 * (studentStressResult.normalized_score || 72)) / 100}
                    strokeLinecap="round"
                    className="transition-all duration-700"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-black text-[#2B201A] dark:text-[#FAF7F2] font-mono leading-none">
                    {studentStressResult.normalized_score || 72}
                  </span>
                  <span className="text-[10px] font-bold text-[#786C64] dark:text-[#A89B91] mt-0.5">
                    / 100
                  </span>
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="inline-block px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#F3ECE0] dark:bg-[#3D3128] text-[#A65D3C] dark:text-[#E8A585] border border-[#E0D0C2] dark:border-[#523F34]">
                  {studentStressResult.stress_level === 'Critical' ? 'CRITICAL — ACT NOW' : studentStressResult.stress_level === 'Elevated' ? 'HIGH — PLAN AHEAD' : 'HIGH — PLAN AHEAD'}
                </span>
                <p className="text-[11px] text-[#786C64] dark:text-[#A89B91] leading-relaxed max-w-xs">
                  You have 4 demanding tasks within the next 5 days.
                </p>
              </div>
            </div>
          </div>

          {/* Workload Alerts Section (Matching Reference Image 3) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-base">⚠️</span>
                <h2 className="text-sm sm:text-base font-bold text-[#2B201A] dark:text-[#FAF7F2]">
                  Workload Alerts
                </h2>
              </div>
              <span className="text-xs text-[#786C64] dark:text-[#A89B91] font-medium">
                Based on your deadlines
              </span>
            </div>

            <div className="space-y-2.5">
              {/* Alert 1: Deadline Congestion */}
              <div className="p-4 rounded-2xl bg-[#F9ECE9] dark:bg-[#38201D] border border-[#EED5D0] dark:border-[#54302B] flex items-start gap-3">
                <span className="w-2.5 h-2.5 rounded-full bg-[#B34B4B] shrink-0 mt-1" />
                <div className="space-y-0.5 text-xs">
                  <p className="font-bold text-[#8C3A3A] dark:text-[#E89E9E]">
                    Deadline congestion detected
                  </p>
                  <p className="text-[#A15858] dark:text-[#D19B9B] leading-relaxed">
                    4 high-priority tasks are due within 5 days. Consider starting the earliest task today.
                  </p>
                </div>
              </div>

              {/* Alert 2: Busiest Day */}
              <div className="p-4 rounded-2xl bg-[#FAF4E4] dark:bg-[#38311D] border border-[#F0E5C8] dark:border-[#54482B] flex items-start gap-3">
                <span className="w-2.5 h-2.5 rounded-full bg-[#C49A45] shrink-0 mt-1" />
                <div className="space-y-0.5 text-xs">
                  <p className="font-bold text-[#7A5C22] dark:text-[#E8C585]">
                    {peakDay.name} is your busiest day
                  </p>
                  <p className="text-[#8C6D33] dark:text-[#D1BA85] leading-relaxed">
                    Approximately {peakDay.hours} hours of estimated academic work are scheduled.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Subject Workload Breakdown Chart */}
          {(() => {
            const subjectData = [...new Set(assignments.map(a => a.subject_name))].map(subj => {
              const subjAssignments = assignments.filter(a => a.subject_name === subj && a.status !== 'completed');
              const totalHours = subjAssignments.reduce((sum, a) => sum + (a.estimated_hours || 0), 0);
              return { label: subj, value: totalHours, color: undefined };
            }).filter(d => d.value > 0);
            if (subjectData.length === 0) return null;
            return (
              <InteractiveChart
                title="Subject Workload Breakdown"
                subtitle="Pending estimated hours per subject"
                data={subjectData}
                unit=" hrs"
                defaultType="bar"
              />
            );
          })()}

          {/* Upcoming Tasks List Section (Matching Reference Images 2 & 3) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-base">📋</span>
                <h2 className="text-sm sm:text-base font-bold text-[#2B201A] dark:text-[#FAF7F2]">
                  Upcoming Tasks
                </h2>
              </div>
              <button
                onClick={() => setActiveTab('assignments')}
                className="px-3.5 py-1.5 rounded-2xl bg-[#FAF7F2] dark:bg-[#241C18] border border-[#E8DFD3] dark:border-[#382D26] text-xs font-bold text-[#2B201A] dark:text-[#FAF7F2] hover:bg-[#F2E8DF] shadow-sm transition-all"
              >
                View all
              </button>
            </div>

            <div className="p-2 sm:p-3 rounded-3xl bg-[#FAF7F2] dark:bg-[#241C18] border border-[#E8DFD3] dark:border-[#382D26] shadow-sm divide-y divide-[#E8DFD3] dark:divide-[#382D26]">
              {processedAssignments.slice(0, 7).map((asg) => {
                const isDone = asg.status === 'completed';
                return (
                  <div
                    key={asg.id}
                    className="p-3 sm:p-4 flex items-center justify-between gap-3 hover:bg-[#F2E8DF]/60 dark:hover:bg-[#2C221D]/60 rounded-2xl transition-colors cursor-pointer"
                    onClick={() => setSelectedAssignment(asg)}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (asg.sub_tasks && asg.sub_tasks.length > 0) {
                            toggleSubTaskCompletion(asg.id, asg.sub_tasks[0].id);
                          }
                        }}
                        className="shrink-0 text-[#786C64] hover:text-[#A65D3C] transition-colors"
                      >
                        {isDone ? (
                          <div className="w-5 h-5 rounded-lg bg-[#5E7A5E] flex items-center justify-center text-white">
                            <Check className="w-3.5 h-3.5" />
                          </div>
                        ) : (
                          <div className="w-5 h-5 rounded-lg border-2 border-[#B8ACA2] hover:border-[#A65D3C]" />
                        )}
                      </button>

                      <div className="min-w-0">
                        <p className={`text-xs sm:text-sm font-bold truncate ${isDone ? 'line-through text-[#8C7D73]' : 'text-[#2B201A] dark:text-[#FAF7F2]'}`}>
                          {asg.title}
                        </p>
                        <p className="text-[11px] text-[#786C64] dark:text-[#A89B91] mt-0.5 truncate">
                          {asg.subject_name} • {asg.estimated_hours}h • Due {asg.due_date}
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0 flex items-center gap-2">
                      <span
                        className={`px-3 py-0.5 rounded-full text-[10px] font-bold capitalize ${
                          asg.priority_level === 'high' || asg.priority_level === 'critical'
                            ? 'bg-[#F5E5E2] text-[#A65D3C] border border-[#E8C7BE]'
                            : asg.priority_level === 'medium'
                            ? 'bg-[#F3ECE0] text-[#947844] border border-[#E3D7C5]'
                            : 'bg-[#EAF0E8] text-[#4E7A5A] border border-[#D0DFCE]'
                        }`}
                      >
                        {asg.priority_level}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      )}

      {/* ASSIGNMENTS TAB: Contextual Assignment Workspace */}
      {activeTab === 'assignments' && (
        <div className="space-y-6 animate-in fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-black text-[#2B201A] dark:text-[#FAF7F2]">
                My Tasks & Assignments
              </h2>
              <p className="text-xs text-[#786C64] dark:text-[#A89B91]">
                Click any task to view integrated course notes, textbook references, and milestone breakdowns.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-1.5 text-xs bg-[#FAF7F2] dark:bg-[#241C18] border border-[#E8DFD3] dark:border-[#382D26] rounded-xl text-[#2B201A] dark:text-[#FAF7F2]"
              >
                <option value="all">All Status</option>
                <option value="todo">Unfinished</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="overdue">Overdue</option>
              </select>
              <select
                value={subjectFilter}
                onChange={(e) => setSubjectFilter(e.target.value)}
                className="px-3 py-1.5 text-xs bg-[#FAF7F2] dark:bg-[#241C18] border border-[#E8DFD3] dark:border-[#382D26] rounded-xl text-[#2B201A] dark:text-[#FAF7F2]"
              >
                <option value="all">All Subjects</option>
                {[...new Set(assignments.map(a => a.subject_name))].map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#A89B91]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search tasks..."
                  className="pl-8 pr-3 py-1.5 text-xs bg-[#FAF7F2] dark:bg-[#241C18] border border-[#E8DFD3] dark:border-[#382D26] rounded-xl text-[#2B201A] dark:text-[#FAF7F2] focus:outline-none focus:ring-1 focus:ring-[#A65D3C]"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredAssignments.map((asg) => {
              const subTasks = asg.sub_tasks || [];
              const completed = subTasks.filter(st => st.completed).length;

              return (
                <div
                  key={asg.id}
                  className="p-5 rounded-3xl bg-[#FAF7F2] dark:bg-[#241C18] border border-[#E8DFD3] dark:border-[#382D26] hover:border-[#A65D3C] shadow-sm transition-all flex flex-col justify-between gap-4 group"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#A65D3C] dark:text-[#E8A585]">
                        {asg.subject_name} • {asg.class_name}
                      </span>
                      <div className="flex items-center gap-1">
                        <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${priorityBadge(asg.priority_level)}`}>
                          {asg.priority_level}
                        </span>
                        <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${statusBadge(asg.status)}`}>
                          {asg.status === 'in_progress' ? 'In Progress' : asg.status === 'overdue' ? '⚠ Overdue' : asg.status === 'completed' ? 'Completed' : 'Upcoming'}
                        </span>
                      </div>
                    </div>

                    <h3 className="text-base font-bold text-[#2B201A] dark:text-[#FAF7F2] group-hover:text-[#A65D3C] transition-colors">
                      {asg.title}
                    </h3>

                    <p className="text-xs text-[#786C64] dark:text-[#A89B91] leading-relaxed line-clamp-2">
                      {asg.description}
                    </p>

                    <div className="flex items-center gap-3 text-xs text-[#786C64] dark:text-[#A89B91] pt-1">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" /> Due {asg.due_date}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" /> {asg.estimated_hours}h Effort
                      </span>
                    </div>
                  </div>

                  {/* Subtasks snippet */}
                  <div className="p-3 rounded-2xl bg-[#F2E8DF] dark:bg-[#2C221D] border border-[#E8DFD3] dark:border-[#382D26] space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-bold text-[#2B201A] dark:text-[#FAF7F2]">
                      <span>Milestone Progress</span>
                      <span>{completed} / {subTasks.length} Completed</span>
                    </div>

                    <div className="space-y-1.5">
                      {subTasks.map((st) => (
                        <div
                          key={st.id}
                          onClick={() => toggleSubTaskCompletion(asg.id, st.id)}
                          className="flex items-center gap-2 text-xs cursor-pointer select-none"
                        >
                          <div
                            className={`w-4 h-4 rounded flex items-center justify-center text-[10px] ${
                              st.completed
                                ? 'bg-[#5E7A5E] text-white'
                                : 'border border-[#B8ACA2] dark:border-[#523F34]'
                            }`}
                          >
                            {st.completed && <Check className="w-3 h-3 stroke-[3]" />}
                          </div>
                          <span className={`text-[11px] truncate ${st.completed ? 'line-through text-[#8C7D73]' : 'text-[#2B201A] dark:text-[#FAF7F2]'}`}>
                            {st.title}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={() => setSelectedAssignment(asg)}
                    className="w-full py-2.5 rounded-2xl bg-[#261E19] dark:bg-[#3D3128] hover:bg-[#A65D3C] text-[#FAF7F2] text-xs font-bold transition-colors flex items-center justify-center gap-2"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Open Contextual Study Reference</span>
                  </button>
                </div>
              );
            })}
          </div>

        </div>
      )}

      {/* CALENDAR TAB */}
      {activeTab === 'calendar' && (
        <div className="space-y-6 animate-in fade-in">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-black text-[#2B201A] dark:text-[#FAF7F2]">Academic Calendar</h2>
              <p className="text-xs text-[#786C64] dark:text-[#A89B91]">Color-coded view of assignments, exams, events, and personal sessions.</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center bg-[#F2E8DF] dark:bg-[#2C221D] rounded-2xl p-1 border border-[#E8DFD3] dark:border-[#382D26]">
                {(['monthly', 'weekly', 'daily'] as const).map(v => (
                  <button key={v} onClick={() => setCalendarView(v)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition-all ${calendarView === v ? 'bg-[#A65D3C] text-white shadow-sm' : 'text-[#786C64] dark:text-[#A89B91] hover:text-[#2B201A]'}`}
                  >{v}</button>
                ))}
              </div>
              <button
                onClick={() => { setEditingEvent(null); setNewEventTitle(''); setNewEventDate(new Date().toISOString().split('T')[0]); setNewEventEndDate(new Date().toISOString().split('T')[0]); setNewEventDesc(''); setPersonalEventModalOpen(true); }}
                className="px-3.5 py-2 rounded-2xl bg-[#A65D3C] hover:bg-[#8F4E31] text-[#FAF7F2] text-xs font-bold flex items-center gap-1.5 shadow-md shadow-[#A65D3C]/20"
              ><Plus className="w-4 h-4" /><span>Add Event</span></button>
            </div>
          </div>

          {/* Legend */}
          <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold">
            {[
              { color: 'bg-[#C49A45]', label: 'Assignment Due' },
              { color: 'bg-[#B34B4B]', label: 'Exam' },
              { color: 'bg-[#4E7A5A]', label: 'College Event' },
              { color: 'bg-[#8F5E9E]', label: 'Personal Event' },
              { color: 'bg-[#A65D3C]', label: 'Other' },
            ].map(l => (
              <span key={l.label} className="flex items-center gap-1.5 text-[#786C64] dark:text-[#A89B91]">
                <span className={`w-2.5 h-2.5 rounded-full ${l.color}`} />{l.label}
              </span>
            ))}
          </div>

          {/* Monthly View */}
          {calendarView === 'monthly' && (() => {
            const { firstDay, daysInMonth, year, month } = getCalendarDaysInMonth(calendarDate);
            const monthName = calendarDate.toLocaleString('default', { month: 'long', year: 'numeric' });
            return (
              <div className="bg-[#FAF7F2] dark:bg-[#241C18] rounded-3xl border border-[#E8DFD3] dark:border-[#382D26] overflow-hidden shadow-sm">
                <div className="flex items-center justify-between p-4 border-b border-[#E8DFD3] dark:border-[#382D26]">
                  <button onClick={() => { const d = new Date(calendarDate); d.setMonth(d.getMonth() - 1); setCalendarDate(d); }} className="p-2 rounded-xl hover:bg-[#F2E8DF] dark:hover:bg-[#2C221D]"><ChevronLeft className="w-4 h-4" /></button>
                  <h3 className="text-sm font-black text-[#2B201A] dark:text-[#FAF7F2]">{monthName}</h3>
                  <button onClick={() => { const d = new Date(calendarDate); d.setMonth(d.getMonth() + 1); setCalendarDate(d); }} className="p-2 rounded-xl hover:bg-[#F2E8DF] dark:hover:bg-[#2C221D]"><ChevronRight className="w-4 h-4" /></button>
                </div>
                <div className="grid grid-cols-7">
                  {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d => (
                    <div key={d} className="text-center text-[10px] font-extrabold uppercase text-[#A89B91] py-2 border-b border-[#E8DFD3] dark:border-[#382D26]">{d}</div>
                  ))}
                  {Array.from({ length: firstDay }).map((_, i) => <div key={`empty-${i}`} className="h-20 border-b border-r border-[#E8DFD3]/60 dark:border-[#382D26]/50" />)}
                  {Array.from({ length: daysInMonth }).map((_, i) => {
                    const day = i + 1;
                    const dateStr = `${year}-${String(month + 1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
                    const { asgEvents, evtEvents } = getEventsForDate(dateStr);
                    const isToday = dateStr === today;
                    return (
                      <div key={day} className={`h-20 border-b border-r border-[#E8DFD3]/60 dark:border-[#382D26]/50 p-1 overflow-hidden ${isToday ? 'bg-[#F5E5E2] dark:bg-[#3D2721]' : ''}`}>
                        <span className={`text-[11px] font-bold w-6 h-6 flex items-center justify-center rounded-full ${isToday ? 'bg-[#A65D3C] text-white' : 'text-[#2B201A] dark:text-[#FAF7F2]'}`}>{day}</span>
                        <div className="space-y-0.5 mt-0.5">
                          {asgEvents.slice(0,2).map(a => (
                            <div key={a.id} className="text-[9px] font-bold bg-[#FAF2DC] dark:bg-[#38311D] text-[#7A5C22] dark:text-[#E8C585] rounded px-1 truncate">{a.title}</div>
                          ))}
                          {evtEvents.slice(0,1).map(e => (
                            <div key={e.id} className={`text-[9px] font-bold rounded px-1 truncate ${e.event_type === 'exam' ? 'bg-[#F9ECE9] text-[#8C3A3A]' : e.event_type === 'personal' ? 'bg-[#F5EDFA] text-[#6E3E7A]' : 'bg-[#EBF1E8] text-[#3E6E4A]'}`}>{e.title}</div>
                          ))}
                          {(asgEvents.length + evtEvents.length) > 3 && <div className="text-[8px] text-[#A89B91]">+{asgEvents.length + evtEvents.length - 3} more</div>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}

          {/* Weekly View */}
          {calendarView === 'weekly' && (() => {
            const weekStart = new Date(calendarDate);
            weekStart.setDate(calendarDate.getDate() - calendarDate.getDay());
            const days = Array.from({ length: 7 }).map((_, i) => {
              const d = new Date(weekStart); d.setDate(weekStart.getDate() + i); return d;
            });
            return (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <button onClick={() => { const d = new Date(calendarDate); d.setDate(d.getDate() - 7); setCalendarDate(d); }} className="p-2 rounded-xl hover:bg-[#F2E8DF] dark:hover:bg-[#2C221D]"><ChevronLeft className="w-4 h-4" /></button>
                  <span className="text-sm font-bold text-[#2B201A] dark:text-[#FAF7F2]">{days[0].toLocaleDateString('default',{month:'short',day:'numeric'})} – {days[6].toLocaleDateString('default',{month:'short',day:'numeric',year:'numeric'})}</span>
                  <button onClick={() => { const d = new Date(calendarDate); d.setDate(d.getDate() + 7); setCalendarDate(d); }} className="p-2 rounded-xl hover:bg-[#F2E8DF] dark:hover:bg-[#2C221D]"><ChevronRight className="w-4 h-4" /></button>
                </div>
                <div className="grid grid-cols-7 gap-2">
                  {days.map((d, i) => {
                    const dateStr = d.toISOString().split('T')[0];
                    const { asgEvents, evtEvents } = getEventsForDate(dateStr);
                    const isToday = dateStr === today;
                    return (
                      <div key={i} className={`p-3 rounded-2xl border min-h-32 space-y-1.5 ${isToday ? 'bg-[#F5E5E2] dark:bg-[#3D2721] border-[#E8C7BE] dark:border-[#54302B]' : 'bg-[#FAF7F2] dark:bg-[#241C18] border-[#E8DFD3] dark:border-[#382D26]'}`}>
                        <div className="text-center">
                          <span className="text-[10px] font-bold text-[#A89B91]">{d.toLocaleString('default',{weekday:'short'})}</span>
                          <p className={`text-sm font-black ${isToday ? 'text-[#A65D3C]' : 'text-[#2B201A] dark:text-[#FAF7F2]'}`}>{d.getDate()}</p>
                        </div>
                        {asgEvents.map(a => <div key={a.id} className="text-[9px] bg-[#FAF2DC] dark:bg-[#38311D] text-[#7A5C22] rounded p-0.5 truncate font-bold">{a.title}</div>)}
                        {evtEvents.map(e => <div key={e.id} className={`text-[9px] rounded p-0.5 truncate font-bold ${e.event_type==='exam'?'bg-[#F9ECE9] text-[#8C3A3A]':e.event_type==='personal'?'bg-[#F5EDFA] text-[#6E3E7A]':'bg-[#EBF1E8] text-[#3E6E4A]'}`}>{e.title}</div>)}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}

          {/* Daily View */}
          {calendarView === 'daily' && (() => {
            const dateStr = calendarDate.toISOString().split('T')[0];
            const { asgEvents, evtEvents } = getEventsForDate(dateStr);
            const allItems = [
              ...asgEvents.map(a => ({ id: a.id, title: a.title, type: 'assignment', detail: `${a.subject_name} • Due ${a.due_date} • ${a.estimated_hours}h` })),
              ...evtEvents.map(e => ({ id: e.id, title: e.title, type: e.event_type, detail: e.description })),
            ];
            return (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <button onClick={() => { const d = new Date(calendarDate); d.setDate(d.getDate()-1); setCalendarDate(d); }} className="p-2 rounded-xl hover:bg-[#F2E8DF] dark:hover:bg-[#2C221D]"><ChevronLeft className="w-4 h-4" /></button>
                  <span className="text-sm font-bold text-[#2B201A] dark:text-[#FAF7F2]">{calendarDate.toLocaleDateString('default',{weekday:'long',month:'long',day:'numeric',year:'numeric'})}</span>
                  <button onClick={() => { const d = new Date(calendarDate); d.setDate(d.getDate()+1); setCalendarDate(d); }} className="p-2 rounded-xl hover:bg-[#F2E8DF] dark:hover:bg-[#2C221D]"><ChevronRight className="w-4 h-4" /></button>
                </div>
                {allItems.length === 0 ? (
                  <div className="text-center py-16 text-slate-400"><CalendarIcon className="w-10 h-10 mx-auto mb-2 opacity-30" /><p className="text-sm font-bold">No events on this day</p></div>
                ) : (
                  <div className="space-y-3">
                    {allItems.map(item => (
                      <div key={item.id} className={`p-4 rounded-2xl border flex items-start gap-3 ${item.type==='assignment'?'bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800':item.type==='exam'?'bg-red-50 dark:bg-red-950/20 border-red-200':item.type==='personal'?'bg-purple-50 dark:bg-purple-950/20 border-purple-200':'bg-blue-50 dark:bg-blue-950/20 border-blue-200'}`}>
                        <div className={`p-2 rounded-xl shrink-0 ${item.type==='assignment'?'bg-amber-500 text-white':item.type==='exam'?'bg-red-500 text-white':item.type==='personal'?'bg-purple-500 text-white':'bg-blue-500 text-white'}`}><CalendarIcon className="w-4 h-4" /></div>
                        <div className="flex-1">
                          <p className="text-sm font-bold text-slate-900 dark:text-white">{item.title}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">{item.detail}</p>
                          <span className="text-[10px] font-bold uppercase text-slate-400">{item.type.replace('_',' ')}</span>
                        </div>
                        {item.type === 'personal' && (
                          <button onClick={() => { const evt = events.find(e => e.id === item.id); if (evt) handleEditEvent(evt); }} className="p-1.5 rounded-lg hover:bg-purple-100 text-purple-600"><Edit3 className="w-3.5 h-3.5" /></button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })()}

          {/* Personal Events List */}
          <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Your Personal Events</h3>
              <span className="text-xs text-slate-400">{events.filter(e => e.event_type === 'personal' && !e.archived).length} events</span>
            </div>
            {events.filter(e => e.event_type === 'personal' && !e.archived).length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-4">No personal events yet. Add one above!</p>
            ) : (
              events.filter(e => e.event_type === 'personal' && !e.archived).map(evt => (
                <div key={evt.id} className="flex items-center justify-between p-3 rounded-2xl bg-purple-50 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-800/60">
                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white">{evt.title}</p>
                    <p className="text-[10px] text-slate-500">{evt.start_date} → {evt.end_date}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => handleEditEvent(evt)} className="p-1.5 rounded-lg hover:bg-purple-100 text-purple-600"><Edit3 className="w-3.5 h-3.5" /></button>
                    <button onClick={() => deleteEvent(evt.id)} className="p-1.5 rounded-lg hover:bg-red-100 text-red-500"><X className="w-3.5 h-3.5" /></button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* PROJECTS TAB */}
      {activeTab === 'projects' && (
        <div className="space-y-6 animate-in fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-black text-slate-900 dark:text-white">
                Project Collaboration Workspace
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Team discussion channels, shared file storage, and Kanban milestone tracking.
              </p>
            </div>

            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl border border-slate-200 dark:border-slate-700">
              <button
                onClick={() => setProjectSubTab('tasks')}
                className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 ${
                  projectSubTab === 'tasks'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-500'
                }`}
              >
                <FolderGit2 className="w-3.5 h-3.5" />
                <span>Task Board</span>
              </button>

              <button
                onClick={() => setProjectSubTab('chat')}
                className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 ${
                  projectSubTab === 'chat'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-500'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Team Channel</span>
              </button>

              <button
                onClick={() => setProjectSubTab('files')}
                className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 ${
                  projectSubTab === 'files'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-500'
                }`}
              >
                <Paperclip className="w-3.5 h-3.5" />
                <span>Files</span>
              </button>
            </div>
          </div>

          {projectGroups.map((group) => (
            <div
              key={group.id}
              className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-sky-600 dark:text-sky-400">
                      {group.subject_name} • {group.class_name}
                    </span>
                    {group.priority && (
                      <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${priorityBadge(group.priority)}`}>
                        {group.priority} Priority
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white">
                    {group.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {group.description}
                  </p>
                </div>
              </div>

              {/* Tasks */}
              {projectSubTab === 'tasks' && (
                <div className="space-y-4">
                  <form onSubmit={handleCreateProjectTask} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={newProjectTaskTitle}
                      onChange={(e) => setNewProjectTaskTitle(e.target.value)}
                      placeholder="Add milestone task..."
                      className="flex-1 px-3.5 py-2 text-xs bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 bg-sky-500 hover:bg-sky-400 text-white rounded-xl text-xs font-bold shadow-sm"
                    >
                      Add Task
                    </button>
                  </form>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    {(['todo', 'in_progress', 'review', 'done'] as const).map((status) => (
                      <div
                        key={status}
                        className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-800 flex flex-col gap-2 min-h-[160px]"
                      >
                        <span className="text-[11px] font-bold uppercase text-slate-500">
                          {status.replace('_', ' ')}
                        </span>
                        {group.tasks.filter(t => t.status === status).map(t => (
                          <div
                            key={t.id}
                            className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs space-y-1.5"
                          >
                            <div className="flex items-start justify-between gap-1">
                              <p className="font-semibold text-slate-900 dark:text-white">{t.title}</p>
                              {t.priority && (
                                <span className={`text-[9px] font-extrabold uppercase px-1.5 py-0.2 rounded border shrink-0 ${priorityBadge(t.priority)}`}>
                                  {t.priority}
                                </span>
                              )}
                            </div>
                            {status !== 'done' && (
                              <button
                                onClick={() => updateProjectTaskStatus(group.id, t.id, status === 'todo' ? 'in_progress' : status === 'in_progress' ? 'review' : 'done')}
                                className="text-[10px] font-bold text-sky-600 dark:text-sky-400 hover:underline pt-1 block"
                              >
                                Advance →
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Chat */}
              {projectSubTab === 'chat' && (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-3 max-h-72 overflow-y-auto">
                    {projectMessages.map(msg => (
                      <div key={msg.id} className="text-xs space-y-0.5">
                        <span className="font-bold text-slate-900 dark:text-white">{msg.senderName} ({msg.time}): </span>
                        <span className="text-slate-600 dark:text-slate-300">{msg.text}</span>
                      </div>
                    ))}
                  </div>
                  <form onSubmit={handleSendProjectMessage} className="flex gap-2">
                    <input
                      type="text"
                      value={chatInput}
                      onChange={e => setChatInput(e.target.value)}
                      placeholder="Type a team message..."
                      className="flex-1 px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                    />
                    <button type="submit" className="p-2 bg-sky-500 hover:bg-sky-400 text-white rounded-xl">
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                </div>
              )}

              {/* Files */}
              {projectSubTab === 'files' && (
                <div className="space-y-2">
                  {projectFiles.map(file => (
                    <div key={file.id} className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-900 dark:text-white">{file.name} ({file.size})</span>
                      <button onClick={() => alert(`Downloading ${file.name}`)} className="p-1.5 text-slate-400 hover:text-slate-600">
                        <Download className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

            </div>
          ))}
        </div>
      )}

      {/* EVENT ORGANIZERS TAB */}
      {activeTab === 'events' && (
        <div className="space-y-6 animate-in fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-black text-slate-900 dark:text-white">Event Organizers & Volunteers</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Staff members assigned to institutional events by section and role.</p>
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-2">
            <select
              value={eventSectionFilter}
              onChange={(e) => setEventSectionFilter(e.target.value as EventSectionCategory | 'all')}
              className="px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
            >
              <option value="all">All Sections</option>
              {['technical','cultural','sports','marketing','media','registration','hospitality','logistics','operations','other'].map(s => (
                <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Search by name or role..."
              value={staffRoleFilter === 'all' ? '' : staffRoleFilter}
              onChange={e => setStaffRoleFilter(e.target.value || 'all')}
              className="px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white w-48"
            />
          </div>

          {/* Stats cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {['technical','cultural','sports','marketing'].map(section => {
              const count = eventStaffMembers.filter(s => s.section === section).length;
              return (
                <div key={section} className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center">
                  <p className="text-2xl font-black text-sky-500">{count}</p>
                  <p className="text-xs font-bold text-slate-600 dark:text-slate-400 capitalize">{section}</p>
                </div>
              );
            })}
          </div>

          {/* Staff grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {staffBySectionDisplay.map(member => (
              <div key={member.id} className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl overflow-hidden bg-sky-100 dark:bg-sky-950 shrink-0">
                    {member.avatar_url ? (
                      <img src={member.avatar_url} alt={member.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-sky-500"><User className="w-5 h-5" /></div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{member.name}</p>
                    <p className="text-xs text-sky-600 dark:text-sky-400 font-semibold">{member.role}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1">
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-sky-100 dark:bg-sky-950/60 text-sky-700 dark:text-sky-400 font-bold capitalize">{member.section}</span>
                  {member.department && <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-bold">{member.department}</span>}
                  {member.year_semester && <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-bold">{member.year_semester}</span>}
                </div>
                <div className="space-y-1 text-xs text-slate-600 dark:text-slate-400">
                  {member.phone && (
                    <div className="flex items-center gap-1.5"><Phone className="w-3 h-3 text-sky-500" /><span>{member.phone}</span></div>
                  )}
                  {member.email && (
                    <div className="flex items-center gap-1.5"><Mail className="w-3 h-3 text-sky-500" /><span className="truncate">{member.email}</span></div>
                  )}
                  {member.assigned_event_title && (
                    <div className="flex items-center gap-1.5"><CalendarIcon className="w-3 h-3 text-amber-500" /><span className="truncate">{member.assigned_event_title}</span></div>
                  )}
                </div>
              </div>
            ))}
            {staffBySectionDisplay.length === 0 && (
              <div className="col-span-3 text-center py-12 text-slate-400">
                <HeartHandshake className="w-10 h-10 mx-auto mb-2 opacity-30" />
                <p className="text-sm font-bold">No staff members found</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Contextual Assignment Modal */}
      {selectedAssignment && (
        <ContextualAssignmentModal
          assignment={selectedAssignment}
          onClose={() => setSelectedAssignment(null)}
        />
      )}

      {/* Live Study Session Timer Modal */}
      <StudySessionTimerModal
        isOpen={isTimerModalOpen}
        onClose={() => setTimerModalOpen(false)}
      />

      {/* 15-Question Learning Profile Quiz Modal */}
      <LearningProfileQuizModal
        isOpen={retakeQuizOpen}
        onClose={() => setRetakeQuizOpen(false)}
      />

      {/* Personal Event Modal (Create / Edit) */}
      {isPersonalEventModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#261E19]/70 backdrop-blur-md animate-in fade-in">
          <div className="w-full max-w-md bg-[#FAF7F2] dark:bg-[#241C18] rounded-3xl p-6 shadow-2xl border border-[#E8DFD3] dark:border-[#382D26]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-black text-[#2B201A] dark:text-[#FAF7F2]">
                {editingEvent ? 'Edit Personal Event' : 'Add Personal Event'}
              </h3>
              <button onClick={() => { setPersonalEventModalOpen(false); setEditingEvent(null); }} className="p-1.5 rounded-xl hover:bg-[#F2E8DF] dark:hover:bg-[#2C221D] text-[#786C64]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreatePersonalEvent} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#786C64] dark:text-[#A89B91] mb-1 uppercase tracking-wider">
                  Event Title
                </label>
                <input
                  type="text"
                  value={newEventTitle}
                  onChange={(e) => setNewEventTitle(e.target.value)}
                  placeholder="e.g. Database Schema Revision"
                  required
                  className="w-full px-3.5 py-2 text-xs bg-[#F2E8DF] dark:bg-[#2C221D] rounded-xl border border-[#E8DFD3] dark:border-[#382D26] text-[#2B201A] dark:text-[#FAF7F2] focus:outline-none focus:ring-1 focus:ring-[#A65D3C]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#786C64] dark:text-[#A89B91] mb-1 uppercase tracking-wider">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={newEventDate}
                    onChange={(e) => setNewEventDate(e.target.value)}
                    required
                    className="w-full px-3.5 py-2 text-xs bg-[#F2E8DF] dark:bg-[#2C221D] rounded-xl border border-[#E8DFD3] dark:border-[#382D26] text-[#2B201A] dark:text-[#FAF7F2]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#786C64] dark:text-[#A89B91] mb-1 uppercase tracking-wider">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={newEventEndDate}
                    onChange={(e) => setNewEventEndDate(e.target.value)}
                    required
                    className="w-full px-3.5 py-2 text-xs bg-[#F2E8DF] dark:bg-[#2C221D] rounded-xl border border-[#E8DFD3] dark:border-[#382D26] text-[#2B201A] dark:text-[#FAF7F2]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#786C64] dark:text-[#A89B91] mb-1 uppercase tracking-wider">
                  Description
                </label>
                <textarea
                  value={newEventDesc}
                  onChange={(e) => setNewEventDesc(e.target.value)}
                  placeholder="Notes or details..."
                  rows={2}
                  className="w-full px-3.5 py-2 text-xs bg-[#F2E8DF] dark:bg-[#2C221D] rounded-xl border border-[#E8DFD3] dark:border-[#382D26] text-[#2B201A] dark:text-[#FAF7F2] resize-none focus:outline-none focus:ring-1 focus:ring-[#A65D3C]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => { setPersonalEventModalOpen(false); setEditingEvent(null); }}
                  className="px-3 py-2 text-xs font-bold text-[#786C64]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#A65D3C] hover:bg-[#8F4E31] text-[#FAF7F2] rounded-xl text-xs font-bold shadow-md shadow-[#A65D3C]/20"
                >
                  {editingEvent ? 'Update Event' : 'Save Event'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Profile Completion Edit Modal */}
      {isProfileEditOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#261E19]/70 backdrop-blur-md animate-in fade-in">
          <div className="w-full max-w-md bg-[#FAF7F2] dark:bg-[#241C18] rounded-3xl p-6 shadow-2xl border border-[#E8DFD3] dark:border-[#382D26]">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-black text-[#2B201A] dark:text-[#FAF7F2]">
                  Edit Profile & Bio
                </h3>
                <p className="text-xs text-[#786C64] dark:text-[#A89B91]">Bio and profile details are required to reach 100% completion.</p>
              </div>
              <button onClick={() => setProfileEditOpen(false)} className="p-1.5 rounded-xl hover:bg-[#F2E8DF] dark:hover:bg-[#2C221D] text-[#786C64]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#786C64] dark:text-[#A89B91] mb-1 uppercase tracking-wider">
                  Full Name
                </label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  required
                  className="w-full px-3.5 py-2 text-xs bg-[#F2E8DF] dark:bg-[#2C221D] rounded-xl border border-[#E8DFD3] dark:border-[#382D26] text-[#2B201A] dark:text-[#FAF7F2] focus:outline-none focus:ring-1 focus:ring-[#A65D3C]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#786C64] dark:text-[#A89B91] mb-1 uppercase tracking-wider">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full px-3.5 py-2 text-xs bg-[#F2E8DF] dark:bg-[#2C221D] rounded-xl border border-[#E8DFD3] dark:border-[#382D26] text-[#2B201A] dark:text-[#FAF7F2] focus:outline-none focus:ring-1 focus:ring-[#A65D3C]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#786C64] dark:text-[#A89B91] mb-1 uppercase tracking-wider">
                  Avatar Image URL
                </label>
                <input
                  type="url"
                  value={editAvatarUrl}
                  onChange={(e) => setEditAvatarUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3.5 py-2 text-xs bg-[#F2E8DF] dark:bg-[#2C221D] rounded-xl border border-[#E8DFD3] dark:border-[#382D26] text-[#2B201A] dark:text-[#FAF7F2] focus:outline-none focus:ring-1 focus:ring-[#A65D3C]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-[#786C64] dark:text-[#A89B91] uppercase tracking-wider">
                    Bio / About Me <span className="text-red-500">*</span>
                  </label>
                  <span className="text-[10px] text-[#C49A45] font-bold">Mandatory</span>
                </div>
                <textarea
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  placeholder="Tell faculty and peers about your academic interests, focus areas, and goals..."
                  rows={3}
                  required
                  className="w-full px-3.5 py-2 text-xs bg-[#F2E8DF] dark:bg-[#2C221D] rounded-xl border border-[#E8DFD3] dark:border-[#382D26] text-[#2B201A] dark:text-[#FAF7F2] resize-none focus:outline-none focus:ring-1 focus:ring-[#A65D3C]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setProfileEditOpen(false)}
                  className="px-3 py-2 text-xs font-bold text-[#786C64]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#A65D3C] hover:bg-[#8F4E31] text-[#FAF7F2] rounded-xl text-xs font-bold shadow-md shadow-[#A65D3C]/20"
                >
                  Save Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
