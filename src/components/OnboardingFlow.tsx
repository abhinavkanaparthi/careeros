import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Check, Loader2, Plus, AlertCircle } from 'lucide-react';
import { StudentProfile } from '../types/career';
import { validateStudentProfile } from '../utils/careerMetrics';

interface OnboardingFlowProps {
  initialProfile: StudentProfile;
  initialStep: 1 | 2 | 3;
  isGenerating: boolean;
  errorMessage: string | null;
  onSaveProgress: (profile: StudentProfile, step: 1 | 2 | 3) => void;
  onComplete: (profile: StudentProfile) => void;
  onLogout: () => void;
}

const SUGGESTED_SKILLS = [
  'Python',
  'TypeScript',
  'JavaScript',
  'React',
  'Node.js',
  'SQL',
  'Java',
  'C',
  'C++',
  'Git',
  'Tailwind CSS',
  'Data Structures',
  'Machine Learning',
  'Docker',
  'Figma',
];

const SUGGESTED_LANGUAGES = ['Python', 'C', 'C++', 'Java', 'TypeScript', 'JavaScript', 'SQL', 'Go', 'Rust'];

const SUGGESTED_INTERESTS = [
  'Full-Stack Web Engineering',
  'Applied AI & Agents',
  'Data Science & Analytics',
  'Cloud & DevOps',
  'Mobile Applications',
  'Open Source Software',
  'Cybersecurity',
  'Product Design',
];

const LEARNING_PREFERENCES = [
  'Hands-on Projects',
  'Interactive Quizzes',
  'Video Walkthroughs',
  'Documentation & Guides',
  'Mock Interviews',
  'Structured Roadmaps',
];

const DAILY_TIME_OPTIONS: { label: string; weeklyHours: number }[] = [
  { label: '30 mins / day', weeklyHours: 4 },
  { label: '1 hour / day', weeklyHours: 7 },
  { label: '1.5 hours / day', weeklyHours: 10 },
  { label: '2 hours / day', weeklyHours: 14 },
  { label: '3+ hours / day', weeklyHours: 21 },
];

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({
  initialProfile,
  initialStep,
  isGenerating,
  errorMessage,
  onSaveProgress,
  onComplete,
  onLogout,
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(initialStep);
  const [form, setForm] = useState<StudentProfile>(initialProfile);
  const [customSkill, setCustomSkill] = useState('');
  const [customLang, setCustomLang] = useState('');
  const [customInterest, setCustomInterest] = useState('');
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  const updateForm = (updater: (prev: StudentProfile) => StudentProfile) => {
    setForm((prev) => {
      const next = updater(prev);
      next.collegeAndBranch = [next.college, next.branch].filter(Boolean).join(' · ');
      next.fieldOfStudy = next.branch || next.college;
      onSaveProgress(next, step);
      return next;
    });
    if (validationErrors.length > 0) setValidationErrors([]);
  };

  const goToStep = (nextStep: 1 | 2 | 3) => {
    setValidationErrors([]);
    setStep(nextStep);
    onSaveProgress(form, nextStep);
  };

  const toggleItem = (
    key: 'currentSkills' | 'programmingLanguages' | 'interests' | 'learningPreferences',
    val: string
  ) => {
    updateForm((prev) => ({
      ...prev,
      [key]: prev[key].includes(val) ? prev[key].filter((x) => x !== val) : [...prev[key], val],
    }));
  };

  const addCustomItem = (
    key: 'currentSkills' | 'programmingLanguages' | 'interests',
    raw: string,
    clear: () => void
  ) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    if (!form[key].includes(trimmed)) {
      updateForm((prev) => ({ ...prev, [key]: [...prev[key], trimmed] }));
    }
    clear();
  };

  const canProceedStep1 =
    form.name.trim().length >= 2 &&
    form.ageOrDob.trim().length > 0 &&
    form.educationStage.trim().length > 0 &&
    form.college.trim().length > 0 &&
    form.branch.trim().length > 0 &&
    form.currentAcademicYear.trim().length > 0;

  const canProceedStep2 = form.currentSkills.length > 0 && form.interests.length > 0;

  const handleFinalSubmit = () => {
    const check = validateStudentProfile(form);
    const extraErrors: string[] = [];
    if (!form.dailyLearningTime.trim()) extraErrors.push('Select your daily available learning time.');
    if (form.learningPreferences.length === 0) extraErrors.push('Select at least one learning preference.');
    const combined = [...check.errors, ...extraErrors];
    if (combined.length > 0) {
      setValidationErrors(combined);
      return;
    }
    setValidationErrors([]);
    onComplete(form);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="min-h-screen bg-slate-50 dark:bg-[#060B18] text-slate-900 dark:text-slate-100 flex flex-col relative overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-0 dark:opacity-100"
        style={{
          background:
            'radial-gradient(ellipse 75% 45% at 50% 0%, rgba(37, 99, 235, 0.14) 0%, rgba(139, 92, 246, 0.06) 45%, transparent 75%)',
        }}
      />

      <header className="relative z-10 border-b border-slate-200 dark:border-slate-800/80 bg-white/90 dark:bg-[#0A101D]/90 backdrop-blur-md">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <span className="font-display font-bold text-slate-900 dark:text-white whitespace-nowrap">
            CareerNova AI
          </span>

          <div className="flex items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
            <span>Step {step} of 3</span>
          </div>

          <button
            type="button"
            onClick={onLogout}
            disabled={isGenerating}
            className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white whitespace-nowrap disabled:opacity-50"
          >
            Sign Out
          </button>
        </div>
      </header>

      <main className="relative z-10 flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="mb-7"
        >
          <p className="text-xs font-medium text-blue-600 dark:text-cyan-400 mb-1.5">
            {form.email ? `Signed in as ${form.email} · ` : ''}Profile saved privately to your account
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
            Welcome to CareerNova AI! Let&apos;s build your future.
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5">
            First, let&apos;s get to know you. Enter your own academic details, skills, dream career, and daily pace—no
            assumptions or placeholder defaults are added.
          </p>
        </motion.div>

        <div className="mb-6" aria-label="Onboarding progress">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
            <span>
              {step === 1
                ? '01. Student Identity & Education'
                : step === 2
                  ? '02. Skills, Languages & Interests'
                  : '03. Dream Career & Learning Plan'}
            </span>
            <span className="font-mono tabular-nums">{Math.round((step / 3) * 100)}%</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-500 transition-transform duration-300 origin-left"
              style={{ transform: `scaleX(${step / 3})` }}
            />
          </div>
        </div>

        {(errorMessage || validationErrors.length > 0) && (
          <div className="mb-6 p-4 rounded-xl border border-red-300 dark:border-red-900/70 bg-red-50 dark:bg-red-950/40 text-red-800 dark:text-red-200 text-sm flex items-start gap-3">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-semibold">
                {errorMessage ? 'Unable to generate your AI career plan' : 'Please complete required details'}
              </p>
              {errorMessage && <p className="opacity-90">{errorMessage}</p>}
              {validationErrors.map((err, idx) => (
                <p key={idx} className="text-xs opacity-90">
                  • {err}
                </p>
              ))}
            </div>
          </div>
        )}

        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white/95 dark:bg-[#0B1224]/90 backdrop-blur-xl p-5 sm:p-8 shadow-sm">
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
                  Personal & Academic Profile
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  Confirm your full name, age or date of birth, education level, college, branch, and academic year.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => updateForm((prev) => ({ ...prev, name: e.target.value }))}
                    placeholder="Enter your full name"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/90 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Age or Date of Birth <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={form.ageOrDob}
                    onChange={(e) => updateForm((prev) => ({ ...prev, ageOrDob: e.target.value }))}
                    placeholder="e.g. 20 or 2005-08-14"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/90 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Education Level <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={form.educationStage}
                    onChange={(e) => updateForm((prev) => ({ ...prev, educationStage: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/90 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select education level...</option>
                    <option value="High School / Pre-University">High School / Pre-University</option>
                    <option value="Diploma / Associate Degree">Diploma / Associate Degree</option>
                    <option value="Undergraduate (B.Tech / B.E.)">Undergraduate (B.Tech / B.E.)</option>
                    <option value="Undergraduate (B.Sc / BCA / BA)">Undergraduate (B.Sc / BCA / BA)</option>
                    <option value="Graduate (M.Tech / M.S. / MCA)">Graduate (M.Tech / M.S. / MCA)</option>
                    <option value="Recent Graduate / Bootcamp">Recent Graduate / Bootcamp</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Current Academic Year <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={form.currentAcademicYear}
                    onChange={(e) => updateForm((prev) => ({ ...prev, currentAcademicYear: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/90 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select academic year...</option>
                    <option value="1st Year">1st Year</option>
                    <option value="2nd Year">2nd Year</option>
                    <option value="3rd Year">3rd Year</option>
                    <option value="4th / Final Year">4th / Final Year</option>
                    <option value="Postgraduate Year 1">Postgraduate Year 1</option>
                    <option value="Postgraduate Year 2">Postgraduate Year 2</option>
                    <option value="Graduated">Graduated</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    College / Institution Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={form.college}
                    onChange={(e) => updateForm((prev) => ({ ...prev, college: e.target.value }))}
                    placeholder="Enter your college or school"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/90 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Branch / Major <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={form.branch}
                    onChange={(e) => updateForm((prev) => ({ ...prev, branch: e.target.value }))}
                    placeholder="e.g. Computer Science, ECE, Data Science"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/90 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    City & Country (optional)
                  </label>
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) => updateForm((prev) => ({ ...prev, location: e.target.value }))}
                    placeholder="e.g. Hyderabad, India"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/90 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
                  Technical Skills, Languages & Interests
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  Pick the skills and languages you currently practice so AI roadmaps match your actual starting point.
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Technical Skills <span className="text-red-500">*</span>
                </label>
                <div className="flex flex-wrap gap-2 mb-3">
                  {Array.from(new Set([...SUGGESTED_SKILLS, ...form.currentSkills])).map((skill) => {
                    const selected = form.currentSkills.includes(skill);
                    return (
                      <button
                        key={skill}
                        type="button"
                        onClick={() => toggleItem('currentSkills', skill)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                          selected
                            ? 'bg-blue-600 border-blue-600 text-white'
                            : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-400'
                        }`}
                      >
                        {selected && <Check className="w-3.5 h-3.5" />}
                        <span>{skill}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={customSkill}
                    onChange={(e) => setCustomSkill(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addCustomItem('currentSkills', customSkill, () => setCustomSkill(''));
                      }
                    }}
                    placeholder="Add skill (e.g. PyTorch, FastAPI, Linux)"
                    className="flex-1 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/90 text-sm text-slate-900 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => addCustomItem('currentSkills', customSkill, () => setCustomSkill(''))}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Programming Languages Known
                </label>
                <div className="flex flex-wrap gap-2 mb-3">
                  {Array.from(new Set([...SUGGESTED_LANGUAGES, ...form.programmingLanguages])).map((lang) => {
                    const selected = form.programmingLanguages.includes(lang);
                    return (
                      <button
                        key={lang}
                        type="button"
                        onClick={() => toggleItem('programmingLanguages', lang)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                          selected
                            ? 'bg-cyan-600 border-cyan-600 text-white'
                            : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-400'
                        }`}
                      >
                        {selected && <Check className="w-3.5 h-3.5" />}
                        <span>{lang}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={customLang}
                    onChange={(e) => setCustomLang(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addCustomItem('programmingLanguages', customLang, () => setCustomLang(''));
                      }
                    }}
                    placeholder="Add language (e.g. Kotlin, R)"
                    className="flex-1 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/90 text-sm text-slate-900 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => addCustomItem('programmingLanguages', customLang, () => setCustomLang(''))}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Career Interests <span className="text-red-500">*</span>
                </label>
                <div className="flex flex-wrap gap-2 mb-3">
                  {Array.from(new Set([...SUGGESTED_INTERESTS, ...form.interests])).map((interest) => {
                    const selected = form.interests.includes(interest);
                    return (
                      <button
                        key={interest}
                        type="button"
                        onClick={() => toggleItem('interests', interest)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                          selected
                            ? 'bg-slate-900 dark:bg-white border-slate-900 dark:border-white text-white dark:text-slate-900'
                            : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-400'
                        }`}
                      >
                        {selected && <Check className="w-3.5 h-3.5" />}
                        <span>{interest}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={customInterest}
                    onChange={(e) => setCustomInterest(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addCustomItem('interests', customInterest, () => setCustomInterest(''));
                      }
                    }}
                    placeholder="Add interest (e.g. Embedded Systems, FinTech)"
                    className="flex-1 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/90 text-sm text-slate-900 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => addCustomItem('interests', customInterest, () => setCustomInterest(''))}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Current Skill Level
                </label>
                <div className="grid grid-cols-3 gap-2 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  {(['Beginner', 'Intermediate', 'Advanced'] as const).map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => updateForm((prev) => ({ ...prev, experienceLevel: level }))}
                      className={`py-2 px-3 rounded-md text-xs sm:text-sm font-medium transition-colors ${
                        form.experienceLevel === level
                          ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
                  Dream Career, Goals & Learning Pace
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  Tell CareerNova AI your target career, past builds (if any), and daily schedule.
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Dream Career / Target Role <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={form.targetRole}
                    onChange={(e) => updateForm((prev) => ({ ...prev, targetRole: e.target.value }))}
                    placeholder="e.g. AI Engineer, Web Developer, Data Scientist"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/90 text-sm text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Career Goal (12-Week Target)
                  </label>
                  <textarea
                    rows={2}
                    value={form.primaryGoal}
                    onChange={(e) => updateForm((prev) => ({ ...prev, primaryGoal: e.target.value }))}
                    placeholder="What specific outcome do you want to achieve in the next 12 weeks?"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/90 text-sm text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Completed Projects So Far (optional)
                  </label>
                  <textarea
                    rows={2}
                    value={form.completedProjectsSummary}
                    onChange={(e) => updateForm((prev) => ({ ...prev, completedProjectsSummary: e.target.value }))}
                    placeholder="Briefly list any projects you have already built, or leave blank if starting fresh"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/90 text-sm text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Learning Preferences <span className="text-red-500">*</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {LEARNING_PREFERENCES.map((pref) => {
                    const selected = form.learningPreferences.includes(pref);
                    return (
                      <button
                        key={pref}
                        type="button"
                        onClick={() => toggleItem('learningPreferences', pref)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                          selected
                            ? 'bg-blue-600 border-blue-600 text-white'
                            : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-400'
                        }`}
                      >
                        {selected && <Check className="w-3.5 h-3.5" />}
                        <span>{pref}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Daily Available Learning Time <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {DAILY_TIME_OPTIONS.map((opt) => {
                    const selected = form.dailyLearningTime === opt.label;
                    return (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() =>
                          updateForm((prev) => ({
                            ...prev,
                            dailyLearningTime: opt.label,
                            weeklyHours: opt.weeklyHours,
                          }))
                        }
                        className={`py-2.5 px-2 rounded-lg border text-xs font-medium transition-colors text-center tabular-nums ${
                          selected
                            ? 'bg-blue-600 border-blue-600 text-white'
                            : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-400'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 tabular-nums">
                  {form.weeklyHours > 0 ? `Estimated pace: ${form.weeklyHours} hours / week` : 'Select a daily learning pace'}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-200 dark:border-slate-800">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    Preferred Language
                  </label>
                  <select
                    value={form.preferredLanguage}
                    onChange={(e) => updateForm((prev) => ({ ...prev, preferredLanguage: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/90 text-sm text-slate-900 dark:text-white"
                  >
                    <option value="English">English</option>
                    <option value="Hindi">Hindi</option>
                    <option value="Telugu">Telugu</option>
                    <option value="Tamil">Tamil</option>
                    <option value="Spanish">Spanish</option>
                    <option value="French">French</option>
                    <option value="German">German</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    GitHub or Portfolio URL (optional)
                  </label>
                  <input
                    type="url"
                    value={form.githubUrl || ''}
                    onChange={(e) => updateForm((prev) => ({ ...prev, githubUrl: e.target.value }))}
                    placeholder="https://github.com/username"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/90 text-sm text-slate-900 dark:text-white"
                  />
                </div>
              </div>
            </div>
          )}

          <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
            {step > 1 ? (
              <button
                type="button"
                disabled={isGenerating}
                onClick={() => goToStep(step === 3 ? 2 : 1)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>
            ) : (
              <div />
            )}

            {step < 3 ? (
              <button
                type="button"
                disabled={(step === 1 && !canProceedStep1) || (step === 2 && !canProceedStep2)}
                onClick={() => goToStep(step === 1 ? 2 : 3)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={isGenerating}
                onClick={handleFinalSubmit}
                className="inline-flex items-center gap-2.5 px-6 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60 transition-colors"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Building Personalized Dashboard...</span>
                  </>
                ) : (
                  <>
                    <span>Generate My Career Dashboard</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </main>
    </motion.div>
  );
};
