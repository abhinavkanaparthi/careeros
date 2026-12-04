import React, { useState, useRef, useEffect } from 'react';
import {
  LayoutDashboard,
  Compass,
  Map,
  FolderKanban,
  BookOpen,
  Radar,
  MessageSquareText,
  UserCheck,
  FileText,
  Sparkles,
  Settings,
  Menu,
  X,
  Sun,
  Moon,
  ChevronDown,
  LogOut,
  Users,
  UserPlus,
  UserCog,
  Shield,
  ArrowUpRight,
} from 'lucide-react';
import { CareerWorkspaceState, KnownAccountSummary, ThemeMode, WorkspaceSection } from '../types/career';
import { formatProfileField } from '../utils/careerMetrics';

interface WorkspaceShellProps {
  workspace: CareerWorkspaceState;
  knownAccounts: KnownAccountSummary[];
  activeSection: WorkspaceSection;
  theme: ThemeMode;
  onSelectSection: (section: WorkspaceSection) => void;
  onToggleTheme: () => void;
  onReturnToLanding: () => void;
  onSwitchAccount: (targetAccount?: KnownAccountSummary) => void;
  onAddAnotherAccount: () => void;
  onLogout: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: { id: WorkspaceSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'discovery', label: 'Career Discovery', icon: Compass },
  { id: 'roadmap', label: 'Career Roadmap', icon: Map },
  { id: 'projects', label: 'Build Projects', icon: FolderKanban },
  { id: 'learn', label: 'Learn & Upskill', icon: BookOpen },
  { id: 'opportunities', label: 'Opportunity Radar', icon: Radar },
  { id: 'interview', label: 'Interview Prep', icon: MessageSquareText },
  { id: 'identity', label: 'LinkedIn & Bio', icon: UserCheck },
  { id: 'resume', label: 'Resume Builder', icon: FileText },
  { id: 'agent', label: 'AI Career Agent', icon: Sparkles },
  { id: 'settings', label: 'Settings & Privacy', icon: Settings },
];

export const WorkspaceShell: React.FC<WorkspaceShellProps> = ({
  workspace,
  knownAccounts,
  activeSection,
  theme,
  onSelectSection,
  onToggleTheme,
  onReturnToLanding,
  onSwitchAccount,
  onAddAnotherAccount,
  onLogout,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setAvatarFailed(false);
  }, [workspace.profile.photoURL, workspace.profile.uid]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(event.target as Node)) {
        setAccountMenuOpen(false);
        setConfirmLogout(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const activeLabel = NAV_ITEMS.find((item) => item.id === activeSection)?.label || 'Dashboard';
  const displayName = formatProfileField(workspace.profile.name);
  const displayEmail = workspace.profile.email || 'Signed-in student';
  const displayTarget = workspace.profile.targetRole?.trim() || 'Dream career not set';
  const photoUrl = workspace.profile.photoURL?.trim();
  const initials = (workspace.profile.name || workspace.profile.email || 'CN')
    .trim()
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const otherAccounts = knownAccounts.filter((a) => a.uid !== workspace.profile.uid);

  const handleNavClick = (section: WorkspaceSection) => {
    onSelectSection(section);
    setMobileMenuOpen(false);
  };

  const renderAvatar = (sizeClass = 'w-9 h-9') => (
    <div
      className={`${sizeClass} rounded-xl overflow-hidden bg-gradient-to-br from-cyan-400/20 via-blue-600/30 to-violet-600/30 border border-cyan-400/30 dark:border-cyan-400/20 shrink-0 flex items-center justify-center shadow-sm`}
    >
      {photoUrl && !avatarFailed ? (
        <img
          src={photoUrl}
          alt={displayName}
          referrerPolicy="no-referrer"
          onError={() => setAvatarFailed(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <span className="font-display text-xs font-bold text-blue-700 dark:text-cyan-300">{initials}</span>
      )}
    </div>
  );

  const SidebarContent = (
    <div className="flex flex-col h-full bg-white dark:bg-[#070D1E] border-r border-slate-200/80 dark:border-slate-800/80">
      {/* Brand Header */}
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200/80 dark:border-slate-800/80 shrink-0">
        <button
          type="button"
          onClick={onReturnToLanding}
          className="flex items-center gap-2.5 text-left group focus-visible:outline-2 focus-visible:outline-blue-500 rounded-lg"
        >
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 via-blue-600 to-violet-600 p-[1.5px] shadow-sm shadow-blue-500/20 group-hover:shadow-blue-500/40 transition-shadow">
            <div className="w-full h-full rounded-[6.5px] bg-[#07112B] flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-cyan-300" />
            </div>
          </div>
          <div>
            <span className="font-display text-base font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap block leading-tight">
              CareerNova AI
            </span>
            <span className="text-[10px] font-medium tracking-wide text-blue-600 dark:text-cyan-400 block uppercase">
              Career OS
            </span>
          </div>
        </button>

        <button
          type="button"
          aria-label="Close navigation drawer"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation items */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Workspace sections">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all whitespace-nowrap text-left ${
                isActive
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-600/25 font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-cyan-200' : 'text-slate-400 dark:text-slate-500'}`} />
              <span className="truncate">{item.label}</span>
              {item.id === 'agent' && (
                <span className="ml-auto text-[10px] font-mono px-1.5 py-0.5 rounded bg-cyan-400/20 text-cyan-700 dark:text-cyan-300 border border-cyan-400/30">
                  AI
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Authenticated Student Summary at Sidebar Footer */}
      <div className="p-3 border-t border-slate-200/80 dark:border-slate-800/80 shrink-0">
        <button
          type="button"
          onClick={() => handleNavClick('settings')}
          className="w-full flex items-center gap-3 text-left p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors border border-transparent hover:border-slate-200 dark:hover:border-slate-700/60"
        >
          {renderAvatar('w-9 h-9')}
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">{displayName}</p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{displayTarget}</p>
          </div>
          <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#050814] text-slate-900 dark:text-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen z-20">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm transition-opacity"
            aria-hidden="true"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-64 max-w-[80vw] h-full z-10 shadow-2xl">
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Navbar */}
        <header className="sticky top-0 z-30 h-16 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/80 dark:bg-[#070D1E]/80 backdrop-blur-md px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open workspace navigation"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Menu className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 text-xs sm:text-sm min-w-0">
              <span className="text-slate-400 dark:text-slate-500 hidden sm:inline">Workspace</span>
              <span className="text-slate-400 dark:text-slate-500 hidden sm:inline">/</span>
              <span className="font-semibold text-slate-900 dark:text-white truncate">{activeLabel}</span>
              {workspace.profile.targetRole && (
                <span className="hidden md:inline-flex text-[11px] font-medium text-blue-600 dark:text-cyan-400 ml-2 px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/50 truncate max-w-xs">
                  Target: {workspace.profile.targetRole}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Quick Action: AI Agent */}
            <button
              type="button"
              onClick={() => onSelectSection('agent')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all shadow-sm shadow-blue-500/20 whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
              <span>Ask AI Agent</span>
            </button>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="p-2 rounded-xl border border-slate-200/80 dark:border-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
            </button>

            {/* Account Switcher & Profile Dropdown */}
            <div className="relative" ref={accountMenuRef}>
              <button
                type="button"
                aria-expanded={accountMenuOpen}
                aria-haspopup="menu"
                aria-label="Account and user profile options"
                onClick={() => setAccountMenuOpen((prev) => !prev)}
                className="flex items-center gap-2 p-1 rounded-xl border border-slate-200/80 dark:border-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors"
              >
                {renderAvatar('w-8 h-8')}
                <span className="hidden md:block text-left text-xs max-w-[110px] truncate">
                  <span className="font-semibold text-slate-900 dark:text-white block truncate">{displayName}</span>
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 pr-0.5" />
              </button>

              {accountMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-72 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B132B]/95 shadow-2xl p-2 z-50 space-y-1 backdrop-blur-xl animate-in fade-in zoom-in-95 duration-150"
                >
                  <div className="px-3 py-2.5 border-b border-slate-200 dark:border-slate-800/80 flex items-center gap-3">
                    {renderAvatar('w-10 h-10')}
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">{displayName}</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{displayEmail}</p>
                    </div>
                  </div>

                  {otherAccounts.length > 0 && (
                    <div className="py-1.5 border-b border-slate-200 dark:border-slate-800/80">
                      <p className="px-3 py-1 text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                        Switch Account
                      </p>
                      {otherAccounts.map((acct) => (
                        <button
                          key={acct.uid}
                          type="button"
                          onClick={() => {
                            setAccountMenuOpen(false);
                            onSwitchAccount(acct);
                          }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors"
                        >
                          <Users className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                          <div className="min-w-0 flex-1">
                            <p className="font-medium text-slate-900 dark:text-white truncate">{acct.name}</p>
                            <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{acct.email}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setAccountMenuOpen(false);
                      onSwitchAccount();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors"
                  >
                    <Users className="w-4 h-4 text-slate-400" />
                    <span>Switch to Another Account</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setAccountMenuOpen(false);
                      onAddAnotherAccount();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors"
                  >
                    <UserPlus className="w-4 h-4 text-slate-400" />
                    <span>Add New Account</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setAccountMenuOpen(false);
                      handleNavClick('settings');
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors"
                  >
                    <UserCog className="w-4 h-4 text-slate-400" />
                    <span>Profile & Data Settings</span>
                  </button>

                  <div className="pt-1 border-t border-slate-200 dark:border-slate-800/80">
                    {!confirmLogout ? (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => setConfirmLogout(true)}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                      </button>
                    ) : (
                      <div className="p-2 space-y-2">
                        <p className="text-[11px] text-slate-600 dark:text-slate-300">
                          Sign out of this session?
                        </p>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setAccountMenuOpen(false);
                              setConfirmLogout(false);
                              onLogout();
                            }}
                            className="flex-1 px-2.5 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700 transition-colors"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmLogout(false)}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Workspace Body */}
        <main className="flex-1 px-4 sm:px-8 py-8 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
