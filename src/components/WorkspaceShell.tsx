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
      className={`${sizeClass} rounded-lg overflow-hidden bg-gradient-to-br from-blue-600/20 to-violet-600/20 border border-slate-200 dark:border-slate-700 shrink-0 flex items-center justify-center`}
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
    <div className="flex flex-col h-full">
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 shrink-0">
        <button
          type="button"
          onClick={onReturnToLanding}
          className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap"
        >
          CareerNova AI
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

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Workspace sections">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Authenticated Student Summary at Sidebar Footer */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-800 shrink-0">
        <button
          type="button"
          onClick={() => handleNavClick('settings')}
          className="w-full flex items-center gap-3 text-left p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors"
        >
          {renderAvatar()}
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">{displayName}</p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{displayTarget}</p>
          </div>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#070B14] text-slate-900 dark:text-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0A101D] sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60"
            aria-hidden="true"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-64 max-w-[80vw] bg-white dark:bg-[#0A101D] border-r border-slate-200 dark:border-slate-800 h-full z-10">
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-[#0A101D]/90 backdrop-blur-md px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open workspace navigation"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
            >
              <Menu className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-400 dark:text-slate-500 hidden sm:inline">Workspace</span>
              <span className="text-slate-400 dark:text-slate-500 hidden sm:inline">/</span>
              <span className="font-semibold text-slate-900 dark:text-white truncate">{activeLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => onSelectSection('agent')}
              className="hidden sm:inline-flex px-3.5 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors whitespace-nowrap"
            >
              Ask AI Agent
            </button>

            {/* Account Switcher & Profile Menu */}
            <div className="relative" ref={accountMenuRef}>
              <button
                type="button"
                aria-expanded={accountMenuOpen}
                aria-haspopup="menu"
                onClick={() => {
                  setAccountMenuOpen((v) => !v);
                  setConfirmLogout(false);
                }}
                className="inline-flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                {renderAvatar('w-7 h-7')}
                <span className="hidden md:inline text-xs font-semibold text-slate-800 dark:text-slate-200 max-w-[120px] truncate">
                  {displayName}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {accountMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-72 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] shadow-xl p-2 z-50 space-y-1"
                >
                  <div className="px-3 py-2.5 border-b border-slate-200 dark:border-slate-800 flex items-center gap-3">
                    {renderAvatar('w-10 h-10')}
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{displayName}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{displayEmail}</p>
                    </div>
                  </div>

                  {otherAccounts.length > 0 && (
                    <div className="py-1.5 border-b border-slate-200 dark:border-slate-800">
                      <p className="px-3 py-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        Switch to another account
                      </p>
                      {otherAccounts.map((acct) => (
                        <button
                          key={acct.uid}
                          type="button"
                          onClick={() => {
                            setAccountMenuOpen(false);
                            onSwitchAccount(acct);
                          }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left text-xs hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          <Users className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                          <div className="min-w-0 flex-1">
                            <p className="font-semibold text-slate-900 dark:text-white truncate">{acct.name}</p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{acct.email}</p>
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
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <Users className="w-4 h-4 text-slate-400" />
                    <span>Switch Account</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setAccountMenuOpen(false);
                      onAddAnotherAccount();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <UserPlus className="w-4 h-4 text-slate-400" />
                    <span>Add Another Account</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setAccountMenuOpen(false);
                      handleNavClick('settings');
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <UserCog className="w-4 h-4 text-slate-400" />
                    <span>Manage Profile</span>
                  </button>

                  <div className="pt-1 border-t border-slate-200 dark:border-slate-800">
                    {!confirmLogout ? (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => setConfirmLogout(true)}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Logout</span>
                      </button>
                    ) : (
                      <div className="p-2 space-y-2">
                        <p className="text-[11px] text-slate-600 dark:text-slate-300">
                          Sign out and clear active session?
                        </p>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setAccountMenuOpen(false);
                              setConfirmLogout(false);
                              onLogout();
                            }}
                            className="flex-1 px-2.5 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700"
                          >
                            Confirm Logout
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmLogout(false)}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs"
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

        <main className="flex-1 px-4 sm:px-8 py-8 max-w-6xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
};
