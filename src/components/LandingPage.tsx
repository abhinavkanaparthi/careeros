import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, ShieldCheck, Compass, Layers, Target, FileText } from 'lucide-react';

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
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#070B14] dark:text-slate-100">
      {/* Top Bar Contract: Strictly 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 dark:border-slate-800/80 bg-slate-50/90 dark:bg-[#070B14]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
          >
            CareerNova AI
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300">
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
              Opportunities
            </a>
            <a
              href="#integrity"
              className="hover:text-slate-900 dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Privacy
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={primaryAction}
              className="px-4 py-2 text-sm font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
            >
              {primaryLabel}
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        {/* Hero Split Section */}
        <section className="max-w-7xl mx-auto px-6 pt-12 pb-16 lg:pt-16 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-medium tracking-wide text-blue-600 dark:text-blue-400 mb-4">
                Personal AI Career Operating System · Built for Students
              </p>

              <h1
                className="font-display font-bold tracking-tight text-slate-900 dark:text-white leading-[1.08] mb-6"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.65rem)', textWrap: 'balance' }}
              >
                From career discovery to interview readiness in one structured workspace.
              </h1>

              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl mb-8">
                CareerNova AI maps your academic background and weekly hours into concrete 12-week roadmaps, portfolio
                project blueprints, verified student opportunities, and honest interview coaching.
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={primaryAction}
                  className="inline-flex items-center gap-2.5 px-6 py-3 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
                >
                  <span>{isAuthenticated ? (hasCompletedOnboarding ? 'Update Career Plan' : 'Start CareerNova AI Onboarding') : 'Sign In to Get Started'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                {isAuthenticated && (
                  <button
                    type="button"
                    onClick={onEnterWorkspace}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors whitespace-nowrap shrink-0"
                  >
                    Explore Workspace
                  </button>
                )}
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[320px] lg:min-h-[430px] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900">
                {!heroImgFailed ? (
                  <img
                    src="/src/assets/images/hero_career_studio_1796365961314.jpg"
                    alt="Focused modern engineering workspace at twilight overlooking city lights"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-gradient-to-br from-slate-900 via-slate-800 to-blue-950 text-slate-200">
                    <Compass className="w-10 h-10 text-blue-400 mb-3" />
                    <p className="font-display text-lg font-semibold">CareerNova AI Studio</p>
                    <p className="text-sm text-slate-400 mt-1">Structured roadmaps, projects, and interview prep</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 4-column summary strip below hero */}
          <div className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <div>
              <p className="font-mono text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">12 Weeks</p>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Phased roadmaps calibrated to your weekly study availability
              </p>
            </div>
            <div>
              <p className="font-mono text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">9 Modules</p>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Discovery, projects, upskilling, radar, interviews, and resume PDF export
              </p>
            </div>
            <div>
              <p className="font-mono text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">Verified</p>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Direct links to GSoC, MLH, SIH, Kaggle, and LeetCode programs
              </p>
            </div>
            <div>
              <p className="font-mono text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">Zero Fabrications</p>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Every bio, bullet, and pitch stays strictly grounded in your real work
              </p>
            </div>
          </div>
        </section>

        {/* Capabilities Bento Section */}
        <section id="capabilities" className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0A101D]">
          <div className="max-w-7xl mx-auto px-6 py-20">
            <div className="max-w-2xl mb-12">
              <p className="text-xs font-medium text-blue-600 dark:text-blue-400 mb-2">Core Operating System</p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                Built around the exact milestones that move students into engineering roles.
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 p-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0D1526] flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-3">
                    <span>01. Discovery & Roadmap</span>
                    <span aria-hidden="true">·</span>
                    <span>Adaptive Planning</span>
                  </div>
                  <h3 className="font-display text-xl font-semibold text-slate-900 dark:text-white mb-3">
                    Tailored role recommendations paired with an editable 3-phase execution plan.
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
                    Compare target engineering tracks side-by-side, inspect required skills, check off weekly tasks,
                    regenerate phases as your goals evolve, and export a clean PDF roadmap anytime.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-slate-200 dark:border-slate-800">
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">Role Fit Rationale</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Grounded in your field of study and existing skills
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">Task Tracking</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      To-do, in-progress, and completed states saved locally
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">PDF Export</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Shareable formatted plan for mentors and advisors
                    </p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-[#0D1526] flex flex-col">
                <div className="aspect-[4/3] w-full overflow-hidden bg-slate-200 dark:bg-slate-900">
                  {!studioImgFailed ? (
                    <img
                      src="/src/assets/images/mentor_workspace_1796365963765.jpg"
                      alt="Two builders collaborating over system architecture sketches in a studio"
                      referrerPolicy="no-referrer"
                      onError={() => setStudioImgFailed(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-slate-800 text-slate-300">
                      <Layers className="w-8 h-8" />
                    </div>
                  )}
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-2">
                      <span>02. Project Studio</span>
                      <span aria-hidden="true">·</span>
                      <span>Starter to Capstone</span>
                    </div>
                    <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white mb-2">
                      Architecture blueprints with milestone checklists.
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                      Move beyond toy tutorials with problem statements, stack recommendations, GitHub links, and honest
                      resume bullet templates.
                    </p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-4 p-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0D1526]">
                <Target className="w-5 h-5 text-blue-600 dark:text-blue-400 mb-4" />
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-2">
                  <span>03. Opportunity Radar</span>
                </div>
                <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white mb-2">
                  Verified fellowships, hackathons, and contests.
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Filter real student programs with clear eligibility criteria and AI-assessed readiness gaps rather than
                  fabricated job listings.
                </p>
              </div>

              <div className="lg:col-span-4 p-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0D1526]">
                <CheckCircle2 className="w-5 h-5 text-blue-600 dark:text-blue-400 mb-4" />
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-2">
                  <span>04. Interview Prep & Upskilling</span>
                </div>
                <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white mb-2">
                  Targeted topic drills and STAR answer feedback.
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Generate micro-lessons with interactive check quizzes and practice technical or behavioral responses
                  with concrete improvement notes.
                </p>
              </div>

              <div className="lg:col-span-4 p-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0D1526]">
                <FileText className="w-5 h-5 text-blue-600 dark:text-blue-400 mb-4" />
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-2">
                  <span>05. Identity & Resume Builder</span>
                </div>
                <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white mb-2">
                  LinkedIn, GitHub bio, and live A4 resume PDF.
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Craft crisp headlines and edit a structured single-page resume synced with your shipped portfolio
                  projects.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Workflow & Opportunities Preview */}
        <section id="workflow" className="border-t border-slate-200 dark:border-slate-800">
          <div className="max-w-7xl mx-auto px-6 py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-medium text-blue-600 dark:text-blue-400 mb-2">Guided Sequence</p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white mb-4">
                How CareerNova AI turns intent into shipped proof.
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
                Every section inside the workspace shares one unified profile context—so updating your target role or
                shipping a new project immediately informs your roadmap, resume, and AI Career Agent.
              </p>
              <button
                type="button"
                onClick={onStartOnboarding}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
              >
                <span>Build Your Career Plan</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div id="opportunities" className="lg:col-span-7 divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-[#0A101D]">
              {[
                {
                  step: '01',
                  title: 'Calibrate Profile & Weekly Hours',
                  detail: 'Set your education stage, region, target role, and realistic weekly commitment in under 2 minutes.',
                },
                {
                  step: '02',
                  title: 'Follow & Adapt Your 12-Week Roadmap',
                  detail: 'Work through Fundamentals, Project, Portfolio, and Interview tasks with live completion tracking.',
                },
                {
                  step: '03',
                  title: 'Match Against Verified Programs',
                  detail: 'Check readiness for GSoC, MLH Hackathons, Smart India Hackathon, Kaggle, and LeetCode rounds.',
                },
                {
                  step: '04',
                  title: 'Rehearse Interviews & Export Your Resume',
                  detail: 'Practice answers with AI critique, refine your LinkedIn summary, and download clean PDF exports.',
                },
              ].map((item) => (
                <div key={item.step} className="p-6 flex items-start gap-5">
                  <span className="font-mono text-sm font-semibold text-blue-600 dark:text-blue-400 tabular-nums pt-0.5">
                    {item.step}
                  </span>
                  <div>
                    <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                      {item.title}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Privacy & Integrity */}
        <section id="integrity" className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0A101D]">
          <div className="max-w-7xl mx-auto px-6 py-16 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 text-xs font-medium mb-2">
                <ShieldCheck className="w-4 h-4" />
                <span>CareerNova AI Integrity & Data Policy</span>
              </div>
              <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white mb-2">
                CareerNova AI never fabricates degrees, jobs, or awards.
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Your workspace state stays in your browser with full JSON backup and reset controls inside Settings &
                Privacy. Placeholder demonstration tracks in Opportunity Radar are explicitly labeled so you always know
                which links point to live official portals.
              </p>
            </div>
            <button
              type="button"
              onClick={primaryAction}
              className="px-5 py-3 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              {isAuthenticated ? 'Launch Workspace' : 'Sign In'}
            </button>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 py-8 px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-display font-semibold text-slate-800 dark:text-slate-200">CareerNova AI</span>
          <div className="flex flex-wrap items-center gap-4">
            <p>Personal AI Career Operating System · Grounded roadmaps, projects, and interview readiness</p>
            <button
              type="button"
              onClick={onReplayIntro}
              className="text-blue-600 dark:text-blue-400 hover:underline font-medium whitespace-nowrap"
            >
              Replay Intro
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
