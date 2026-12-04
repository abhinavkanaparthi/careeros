import React, { useState } from 'react';
import { ArrowRight, Compass, Layers, Target, FileText, Sparkles, Shield, CheckCircle2, ChevronRight, Terminal, Trophy, FolderKanban } from 'lucide-react';

interface LandingPageProps {
  isAuthenticated: boolean;
  hasCompletedOnboarding: boolean;
  onSignIn: () => void;
  onStartOnboarding: () => void;
  onEnterWorkspace: () => void;
  onReplayIntro: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  isAuthenticated,
  hasCompletedOnboarding,
  onSignIn,
  onStartOnboarding,
  onEnterWorkspace,
  onReplayIntro,
}) => {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [studioImgFailed, setStudioImgFailed] = useState(false);

  const primaryAction = !isAuthenticated
    ? onSignIn
    : hasCompletedOnboarding
      ? onEnterWorkspace
      : onStartOnboarding;

  const primaryLabel = !isAuthenticated
    ? 'Sign In / Create Account'
    : hasCompletedOnboarding
      ? 'Open Workspace'
      : 'Complete Onboarding';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#050814] dark:text-slate-100 selection:bg-blue-600/30">
      {/* Ambient background glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden opacity-40 dark:opacity-60"
      >
        <div className="absolute -top-32 left-1/4 w-[500px] h-[500px] rounded-full blur-[140px] bg-gradient-to-br from-cyan-500/20 to-blue-600/30" />
        <div className="absolute top-[35%] -right-24 w-[450px] h-[450px] rounded-full blur-[140px] bg-gradient-to-br from-violet-600/20 to-indigo-600/30" />
        <div className="absolute bottom-10 left-10 w-[400px] h-[400px] rounded-full blur-[130px] bg-gradient-to-br from-blue-500/15 to-cyan-500/15" />
      </div>

      {/* Top Bar Contract: Exactly 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-white/10 bg-white/80 dark:bg-[#070D1E]/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="#top"
            className="flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 group"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 via-blue-600 to-violet-600 p-[1.5px] shadow-sm shadow-blue-500/20 group-hover:shadow-blue-500/40 transition-shadow">
              <div className="w-full h-full rounded-[6.5px] bg-[#07112B] flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-cyan-300" />
              </div>
            </div>
            <span>CareerNova AI</span>
          </a>

          {/* Zone 2: 4 clean single-line nav links */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a
              href="#capabilities"
              className="hover:text-slate-900 dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Capabilities
            </a>
            <a
              href="#workflow"
              className="hover:text-slate-900 dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Workflow
            </a>
            <a
              href="#opportunities"
              className="hover:text-slate-900 dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Opportunity Radar
            </a>
            <a
              href="#integrity"
              className="hover:text-slate-900 dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Security & Privacy
            </a>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="shrink-0 flex items-center gap-3">
            <button
              type="button"
              onClick={primaryAction}
              className="px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 transition-all shadow-md shadow-blue-500/20 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
            >
              {primaryLabel}
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="relative z-10">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-6 pt-12 pb-16 lg:pt-18 lg:pb-22">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-blue-500/30 bg-blue-500/10 text-blue-600 dark:text-cyan-300 text-xs font-semibold w-fit mb-5 backdrop-blur-md">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                <span>Personal AI Career Operating System · Built for Students</span>
              </div>

              <h1
                className="font-display font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.08] mb-6"
                style={{ fontSize: 'clamp(2.35rem, 4.2vw, 3.85rem)', textWrap: 'balance' }}
              >
                From career discovery to interview readiness in one structured workspace.
              </h1>

              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl mb-8">
                CareerNova AI maps your academic background, known languages, and available study hours into concrete
                12-week roadmaps, production-grade project blueprints, verified student fellowships, and rigorous interview prep.
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={primaryAction}
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 text-white text-sm font-semibold hover:opacity-95 transition-all shadow-lg shadow-blue-600/30 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
                >
                  <span>
                    {isAuthenticated
                      ? hasCompletedOnboarding
                        ? 'Update Career Plan'
                        : 'Resume Student Onboarding'
                      : 'Sign In to Build Your Career OS'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                {isAuthenticated && (
                  <button
                    type="button"
                    onClick={onEnterWorkspace}
                    className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl border border-slate-300 dark:border-white/15 text-sm font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 transition-all whitespace-nowrap shrink-0"
                  >
                    Open Workspace
                  </button>
                )}
              </div>
            </div>

            {/* Hero Visual Card / Interactive Preview */}
            <div className="lg:col-span-6 flex items-center">
              <div className="w-full rounded-2xl overflow-hidden border border-slate-200 dark:border-white/10 bg-slate-900 shadow-2xl relative group">
                {!heroImgFailed ? (
                  <div className="relative aspect-[16/11] w-full overflow-hidden">
                    <img
                      src="/src/assets/images/career_future_ai_hero_1796376032603.jpg"
                      alt="Futuristic AI-powered career pathway illustration with neural brain and connected nodes"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgFailed(true)}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#070D1E] via-transparent to-black/20" />
                    
                    {/* Floating HUD Preview Cards */}
                    <div className="absolute bottom-4 left-4 right-4 p-4 rounded-xl bg-[#0B132B]/90 border border-white/10 backdrop-blur-xl flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-lg bg-cyan-400/20 border border-cyan-400/40 flex items-center justify-center shrink-0">
                          <Terminal className="w-4 h-4 text-cyan-300" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-white truncate">12-Week Production Roadmap</p>
                          <p className="text-[11px] text-slate-400 truncate">Calibrated to 10 hours/week study schedule</p>
                        </div>
                      </div>
                      <span className="font-mono text-xs font-semibold text-cyan-300 bg-cyan-500/10 px-2 py-1 rounded border border-cyan-400/20 shrink-0">
                        Active
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="aspect-[16/11] w-full flex flex-col items-center justify-center p-8 bg-gradient-to-br from-slate-900 via-[#0B132B] to-blue-950 text-slate-200">
                    <Compass className="w-12 h-12 text-cyan-400 mb-3" />
                    <p className="font-display text-xl font-bold">CareerNova AI Operating System</p>
                    <p className="text-sm text-slate-400 mt-1">Structured career roadmaps, projects, and interview coaching</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 4-column summary strip */}
          <div className="mt-14 pt-8 border-t border-slate-200/80 dark:border-white/10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="p-4 rounded-xl bg-white/50 dark:bg-white/[0.02] border border-slate-200/60 dark:border-white/5">
              <p className="font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">12-Week Horizons</p>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                Structured phases calibrated strictly to your academic calendar and weekly study hours
              </p>
            </div>
            <div className="p-4 rounded-xl bg-white/50 dark:bg-white/[0.02] border border-slate-200/60 dark:border-white/5">
              <p className="font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">9 Core Modules</p>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                Career discovery, portfolio blueprints, upskilling, verified radar, ATS resume, and mock interviews
              </p>
            </div>
            <div className="p-4 rounded-xl bg-white/50 dark:bg-white/[0.02] border border-slate-200/60 dark:border-white/5">
              <p className="font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">Verified Radar</p>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                Direct official applications for GSoC, MLH, SIH, Kaggle competitions, and research fellowships
              </p>
            </div>
            <div className="p-4 rounded-xl bg-white/50 dark:bg-white/[0.02] border border-slate-200/60 dark:border-white/5">
              <p className="font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">Zero Fabrications</p>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                Every resume bullet, bio pitch, and roadmap milestone stays grounded in your real work
              </p>
            </div>
          </div>
        </section>

        {/* Capabilities Bento Grid */}
        <section id="capabilities" className="border-t border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#070D1E]/60 py-20">
          <div className="max-w-7xl mx-auto px-6">
            <div className="max-w-2xl mb-14">
              <p className="text-xs font-semibold text-blue-600 dark:text-cyan-400 uppercase tracking-wider mb-2">
                Core Architecture
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
                Everything required to transition from student to software engineer.
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Card 1: Discovery & Roadmap */}
              <div className="lg:col-span-7 p-8 rounded-2xl border border-slate-200/80 dark:border-white/10 bg-slate-50 dark:bg-[#0B132B]/80 flex flex-col justify-between shadow-sm">
                <div>
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400 mb-3">
                    <span>01. Discovery & Roadmap</span>
                    <span aria-hidden="true">·</span>
                    <span>Adaptive Planning</span>
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mb-3">
                    Target career matching paired with an editable 3-horizon execution plan.
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
                    Compare specialized engineering tracks side-by-side, analyze required skills against your current knowledge,
                    check off progress, and export a clean PDF roadmap anytime.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-slate-200 dark:border-white/10">
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">Fit Rationale</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Matched to your branch, year, and languages
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">Task Lifecycle</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Todo, in-progress, and completed states
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">PDF Roadmap</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Exportable print-ready PDF schedule
                    </p>
                  </div>
                </div>
              </div>

              {/* Card 2: Production Projects */}
              <div className="lg:col-span-5 p-8 rounded-2xl border border-slate-200/80 dark:border-white/10 bg-slate-50 dark:bg-[#0B132B]/80 flex flex-col justify-between shadow-sm">
                <div>
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400 mb-3">
                    <span>02. Build Projects</span>
                    <span aria-hidden="true">·</span>
                    <span>Portfolio Blueprints</span>
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mb-3">
                    Architectural blueprints with concrete milestone checklists.
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
                    Move beyond cookie-cutter tutorial clones. Build full-stack projects featuring real architectures, database
                    schemas, and pre-formatted resume bullet templates.
                  </p>
                </div>

                <div className="pt-6 border-t border-slate-200 dark:border-white/10 flex items-center justify-between">
                  <span className="text-xs text-slate-500 dark:text-slate-400">Add directly to resume in 1 click</span>
                  <FolderKanban className="w-5 h-5 text-blue-500" />
                </div>
              </div>

              {/* Card 3: Interactive Learning */}
              <div className="lg:col-span-4 p-8 rounded-2xl border border-slate-200/80 dark:border-white/10 bg-slate-50 dark:bg-[#0B132B]/80 flex flex-col justify-between shadow-sm">
                <div>
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400 mb-3">
                    <span>03. Learn & Upskill</span>
                    <span aria-hidden="true">·</span>
                    <span>Interactive AI Modules</span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white mb-2">
                    Dynamic topics, code explanations, and self-evaluating quizzes.
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    Generate in-depth explanations on data structures, distributed systems, or cloud services with verified multi-lingual explanations.
                  </p>
                </div>
              </div>

              {/* Card 4: Opportunity Radar */}
              <div className="lg:col-span-4 p-8 rounded-2xl border border-slate-200/80 dark:border-white/10 bg-slate-50 dark:bg-[#0B132B]/80 flex flex-col justify-between shadow-sm">
                <div>
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400 mb-3">
                    <span>04. Opportunity Radar</span>
                    <span aria-hidden="true">·</span>
                    <span>Verified Fellowships</span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white mb-2">
                    Vetted student fellowships, hackathons, and open source programs.
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    Track deadlines and eligibility criteria for GSoC, MLH, SIH, and research fellowships without algorithmic noise.
                  </p>
                </div>
              </div>

              {/* Card 5: Resume & Interview Prep */}
              <div className="lg:col-span-4 p-8 rounded-2xl border border-slate-200/80 dark:border-white/10 bg-slate-50 dark:bg-[#0B132B]/80 flex flex-col justify-between shadow-sm">
                <div>
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400 mb-3">
                    <span>05. Interview & Resume</span>
                    <span aria-hidden="true">·</span>
                    <span>Honest AI Feedback</span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white mb-2">
                    ATS keyword scoring and calibrated answer rubrics.
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    Practice role-specific interview questions, receive honest rubric scoring on STAR method responses, and export ATS-optimized resumes.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Workflow Steps */}
        <section id="workflow" className="max-w-7xl mx-auto px-6 py-20">
          <div className="max-w-2xl mb-14">
            <p className="text-xs font-semibold text-blue-600 dark:text-cyan-400 uppercase tracking-wider mb-2">
              Structured Progression
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
              Five clear phases from freshman year to full-time engineering offer.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
            {[
              {
                step: '01',
                title: 'Onboarding & Fit',
                detail: 'Input academic credentials, existing skills, and weekly study hours.',
              },
              {
                step: '02',
                title: 'Horizon Roadmap',
                detail: 'Review calibrated 30-day, 3-month, and 6-month milestones.',
              },
              {
                step: '03',
                title: 'Production Projects',
                detail: 'Ship architectural blueprints with full-stack requirements.',
              },
              {
                step: '04',
                title: 'Opportunity Match',
                detail: 'Apply directly to verified open-source programs and fellowships.',
              },
              {
                step: '05',
                title: 'Interview Ready',
                detail: 'Simulate technical questions and export verified ATS resumes.',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="p-6 rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#070D1E]/80 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <span className="font-mono text-xs font-bold text-cyan-500 dark:text-cyan-400 block mb-3">
                    {item.step}
                  </span>
                  <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white mb-2">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{item.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Security & Data Integrity */}
        <section id="integrity" className="border-t border-slate-200/80 dark:border-white/10 bg-slate-50 dark:bg-[#070D1E]/40 py-16">
          <div className="max-w-7xl mx-auto px-6 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2 text-blue-600 dark:text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-2">
                <Shield className="w-4 h-4" />
                <span>CareerNova AI Security & Privacy Policy</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-3">
                Zero fake accounts. Complete data isolation per student.
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Your workspace is secured with Firebase Authentication and strict Firestore ownership rules. Users can only access
                their own records. You have instant JSON backup, reset controls, and permanent account deletion options.
              </p>
            </div>
            <button
              type="button"
              onClick={primaryAction}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs sm:text-sm font-semibold hover:opacity-95 transition-opacity whitespace-nowrap shrink-0 shadow-md shadow-blue-500/20"
            >
              {isAuthenticated ? 'Launch Workspace' : 'Sign In Now'}
            </button>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200/80 dark:border-white/10 py-8 px-6 bg-white dark:bg-[#050814]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <span className="font-display font-bold text-slate-900 dark:text-white">CareerNova AI</span>
            <span>·</span>
            <span>Personal AI Career Operating System</span>
          </div>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={onReplayIntro}
              className="text-blue-600 dark:text-cyan-400 hover:underline font-medium whitespace-nowrap"
            >
              Replay 3s Intro
            </button>
            <span>© {new Date().getFullYear()} CareerNova AI</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
