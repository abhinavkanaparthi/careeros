import React, { useState } from 'react';
import {
  Check,
  Copy,
  FolderPlus,
  Loader2,
  Sparkles,
  Square,
  CheckSquare,
  AlertCircle,
  FilePlus2,
  Plus,
  Trash2,
  X,
  Code2,
  Terminal,
  ExternalLink,
} from 'lucide-react';
import { ProjectBlueprint, StudentProfile } from '../../types/career';
import { generateProjectBlueprints } from '../../services/api';
import { formatProfileField, hasRequiredProfileForAi } from '../../utils/careerMetrics';

interface ProjectsViewProps {
  profile: StudentProfile;
  projects: ProjectBlueprint[];
  onAddProjects: (newProjects: ProjectBlueprint[]) => void;
  onUpdateProject: (updated: ProjectBlueprint) => void;
  onDeleteProject: (projectId: string) => void;
  onAddProjectToResume: (project: ProjectBlueprint) => void;
}

export const ProjectsView: React.FC<ProjectsViewProps> = ({
  profile,
  projects,
  onAddProjects,
  onUpdateProject,
  onDeleteProject,
  onAddProjectToResume,
}) => {
  const [customPrompt, setCustomPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [pushedId, setPushedId] = useState<string | null>(null);

  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customTitle, setCustomTitle] = useState('');
  const [customProblem, setCustomProblem] = useState('');
  const [customObjectives, setCustomObjectives] = useState('');
  const [customOutcome, setCustomOutcome] = useState('');
  const [customStack, setCustomStack] = useState('');
  const [customDifficulty, setCustomDifficulty] = useState<ProjectBlueprint['difficulty']>('Intermediate');
  const [customStatus, setCustomStatus] = useState<ProjectBlueprint['status']>('building');
  const [customRepo, setCustomRepo] = useState('');

  const profileReady = hasRequiredProfileForAi(profile);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileReady) {
      setError('Complete your student profile (name, education, dream career, and skills) before generating projects.');
      return;
    }
    setIsGenerating(true);
    setError(null);
    try {
      const res = await generateProjectBlueprints(profile, customPrompt);
      if (res.projects?.length) {
        onAddProjects(res.projects);
        setCustomPrompt('');
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAddCustomProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTitle.trim()) return;
    const stackArr = customStack
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const objectiveArr = customObjectives
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const newProj: ProjectBlueprint = {
      id: `custom-proj-${Date.now()}`,
      title: customTitle.trim(),
      difficulty: customDifficulty,
      problemStatement: customProblem.trim() || 'Custom portfolio project built to demonstrate engineering depth.',
      objectives:
        objectiveArr.length > 0
          ? objectiveArr
          : ['Deliver clean core functionality', 'Document architecture & setup in README'],
      architectureSummary:
        stackArr.length > 0
          ? `Implemented using ${stackArr.join(', ')} with documented setup and repository source.`
          : 'Modular implementation with clean architecture and documentation.',
      techStack: stackArr.length > 0 ? stackArr : ['TypeScript', 'React'],
      requiredSkills: stackArr.length > 0 ? stackArr : profile.currentSkills.slice(0, 3),
      milestones: [
        { id: `cm-1-${Date.now()}`, label: 'Core functionality & architecture complete', completed: customStatus === 'shipped' },
        { id: `cm-2-${Date.now()}`, label: 'README, screenshots, and live deployment verified', completed: customStatus === 'shipped' },
      ],
      expectedOutcome:
        customOutcome.trim() || 'Deployable portfolio repository demonstrating end-to-end engineering ownership.',
      resumeBulletTemplate: `Built ${customTitle.trim()} using ${stackArr.join(', ') || 'modern technologies'} to solve [problem] for [target outcome].`,
      status: customStatus,
      repoUrl: customRepo.trim(),
      demoUrl: '',
    };

    onAddProjects([newProj]);
    setCustomTitle('');
    setCustomProblem('');
    setCustomObjectives('');
    setCustomOutcome('');
    setCustomStack('');
    setCustomRepo('');
    setShowCustomForm(false);
  };

  const toggleMilestone = (project: ProjectBlueprint, milestoneId: string) => {
    const updated: ProjectBlueprint = {
      ...project,
      milestones: project.milestones.map((m) =>
        m.id === milestoneId ? { ...m, completed: !m.completed } : m
      ),
    };
    onUpdateProject(updated);
  };

  const copyBullet = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const pushToResume = (project: ProjectBlueprint) => {
    onAddProjectToResume(project);
    setPushedId(project.id);
    setTimeout(() => setPushedId(null), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] font-mono uppercase tracking-wider text-cyan-400/90 font-medium">
              Portfolio Studio
            </span>
            <span className="text-slate-600">·</span>
            <span className="text-[11px] text-slate-400">
              {projects.length} {projects.length === 1 ? 'Project' : 'Projects'} in Catalog
            </span>
          </div>
          <h1 className="font-display text-2xl font-bold text-white tracking-tight">
            AI Project Studio &amp; Portfolio
          </h1>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl leading-relaxed">
            Engineering blueprints tailored to <span className="text-slate-200">{formatProfileField(profile.branch)}</span> &amp;{' '}
            <span className="text-slate-200">{formatProfileField(profile.targetRole)}</span> with milestone tracking, architecture specs, and instant resume bullets.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCustomForm((v) => !v)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/10 bg-white/[0.04] text-sm font-medium text-slate-200 hover:bg-white/[0.08] hover:border-cyan-500/30 transition-all whitespace-nowrap shrink-0 shadow-sm"
        >
          {showCustomForm ? <X className="w-4 h-4 text-slate-400" /> : <Plus className="w-4 h-4 text-cyan-400" />}
          <span>{showCustomForm ? 'Close Custom Form' : 'Add Custom Project'}</span>
        </button>
      </div>

      {/* Custom Project Form */}
      {showCustomForm && (
        <form
          onSubmit={handleAddCustomProject}
          className="p-5 sm:p-6 rounded-2xl border border-cyan-500/30 bg-gradient-to-b from-[#0B1528] to-[#060B18] shadow-xl shadow-cyan-950/20 backdrop-blur-xl space-y-4"
        >
          <div className="flex items-center gap-2 pb-2 border-b border-white/10">
            <Code2 className="w-4 h-4 text-cyan-400" />
            <h2 className="font-display text-base font-semibold text-white">
              Log Custom Portfolio Project
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              placeholder="Project Title (e.g., Campus Transit Live Route Engine)"
              className="px-3.5 py-2.5 rounded-xl border border-white/10 bg-slate-900/80 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50"
            />
            <input
              type="text"
              value={customStack}
              onChange={(e) => setCustomStack(e.target.value)}
              placeholder="Tech stack (e.g., React, TypeScript, FastAPI, PostgreSQL)"
              className="px-3.5 py-2.5 rounded-xl border border-white/10 bg-slate-900/80 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50"
            />
            <select
              value={customDifficulty}
              onChange={(e) => setCustomDifficulty(e.target.value as ProjectBlueprint['difficulty'])}
              aria-label="Project Difficulty"
              className="px-3.5 py-2.5 rounded-xl border border-white/10 bg-slate-900/90 text-sm text-slate-200 focus:outline-none focus:border-cyan-500/50"
            >
              <option value="Starter">Starter (Proof-of-Concept)</option>
              <option value="Intermediate">Intermediate (Full-Stack Feature)</option>
              <option value="Capstone">Capstone (Production Grade)</option>
            </select>
            <select
              value={customStatus}
              onChange={(e) => setCustomStatus(e.target.value as ProjectBlueprint['status'])}
              aria-label="Project Status"
              className="px-3.5 py-2.5 rounded-xl border border-white/10 bg-slate-900/90 text-sm text-slate-200 focus:outline-none focus:border-cyan-500/50"
            >
              <option value="planned">Status: Planned</option>
              <option value="building">Status: In Progress</option>
              <option value="shipped">Status: Shipped / Deployed</option>
            </select>
          </div>
          <textarea
            rows={2}
            value={customProblem}
            onChange={(e) => setCustomProblem(e.target.value)}
            placeholder="Problem statement: What user pain point or technical challenge does this solve?"
            className="w-full px-3.5 py-2.5 rounded-xl border border-white/10 bg-slate-900/80 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={customObjectives}
              onChange={(e) => setCustomObjectives(e.target.value)}
              placeholder="Core objectives (comma-separated, e.g. Sub-50ms latency, OAuth2 auth)"
              className="px-3.5 py-2.5 rounded-xl border border-white/10 bg-slate-900/80 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50"
            />
            <input
              type="text"
              value={customOutcome}
              onChange={(e) => setCustomOutcome(e.target.value)}
              placeholder="Expected measurable outcome (e.g. Deployed app with 99.9% uptime)"
              className="px-3.5 py-2.5 rounded-xl border border-white/10 bg-slate-900/80 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50"
            />
          </div>
          <div className="flex flex-col sm:flex-row gap-3 justify-between items-stretch sm:items-center pt-2">
            <input
              type="url"
              value={customRepo}
              onChange={(e) => setCustomRepo(e.target.value)}
              placeholder="Optional GitHub repo URL (https://github.com/...)"
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-white/10 bg-slate-900/80 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50"
            />
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white text-sm font-semibold transition-all shadow-md shadow-blue-500/20 whitespace-nowrap"
            >
              Save to Catalog
            </button>
          </div>
        </form>
      )}

      {/* AI Recommendation Bar */}
      <form
        onSubmit={handleGenerate}
        className="p-4 sm:p-5 rounded-2xl border border-white/10 bg-gradient-to-b from-[#0B1528]/80 to-[#060B18]/90 backdrop-blur-xl flex flex-col sm:flex-row gap-3 shadow-lg"
      >
        <div className="relative flex-1">
          <Terminal className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={customPrompt}
            onChange={(e) => setCustomPrompt(e.target.value)}
            placeholder="Focus area (e.g. Distributed database engine, medical imaging classifier, fintech reconciliation)"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-white/10 bg-slate-900/80 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all"
          />
        </div>
        <button
          type="submit"
          disabled={isGenerating || !profileReady}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white text-sm font-semibold disabled:opacity-50 transition-all shadow-lg shadow-blue-500/20 whitespace-nowrap shrink-0"
        >
          {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          <span>{isGenerating ? 'Designing Blueprints...' : 'Recommend 3 Blueprints'}</span>
        </button>
      </form>

      {error && (
        <div className="p-4 rounded-xl border border-red-500/30 bg-red-950/40 text-red-200 text-sm flex items-start gap-3 backdrop-blur-sm">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-400" />
          <p>{error}</p>
        </div>
      )}

      {projects.length === 0 ? (
        <div className="p-12 text-center rounded-2xl border border-dashed border-white/15 bg-[#0B1528]/40 backdrop-blur-sm">
          <FolderPlus className="w-10 h-10 text-slate-500 mx-auto mb-3" />
          <h2 className="font-display text-lg font-semibold text-white">No project blueprints yet</h2>
          <p className="text-sm text-slate-400 mt-1 max-w-md mx-auto">
            Generate curated starter, intermediate, and capstone blueprints tailored to {formatProfileField(profile.targetRole)} or add your own build logs.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {projects.map((project) => {
            const doneCount = project.milestones.filter((m) => m.completed).length;
            const difficultyColor =
              project.difficulty === 'Starter'
                ? 'text-cyan-400'
                : project.difficulty === 'Intermediate'
                ? 'text-blue-400'
                : 'text-purple-400';

            return (
              <article
                key={project.id}
                className="p-6 rounded-2xl border border-white/10 bg-gradient-to-b from-[#0B1528]/80 to-[#060B18]/90 backdrop-blur-xl shadow-lg space-y-5 hover:border-white/20 transition-all"
              >
                {/* Project Header Bar */}
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-mono">
                      <span className={`font-semibold ${difficultyColor}`}>{project.difficulty}</span>
                      <span className="text-slate-600">·</span>
                      <span className="text-slate-400 truncate max-w-md">{project.techStack.join(' · ')}</span>
                    </div>
                    <h2 className="font-display text-xl font-bold text-white mt-1">
                      {project.title}
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <select
                      aria-label={`Project status for ${project.title}`}
                      value={project.status}
                      onChange={(e) =>
                        onUpdateProject({
                          ...project,
                          status: e.target.value as ProjectBlueprint['status'],
                        })
                      }
                      className="px-3 py-1.5 rounded-lg border border-white/10 bg-slate-900/90 text-xs font-medium text-slate-200 focus:outline-none focus:border-cyan-500/40"
                    >
                      <option value="planned">Planned</option>
                      <option value="building">In Progress</option>
                      <option value="shipped">Shipped</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => pushToResume(project)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/10 bg-white/[0.04] text-xs font-medium text-slate-200 hover:bg-white/[0.08] hover:border-cyan-500/30 transition-colors whitespace-nowrap"
                    >
                      {pushedId === project.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <FilePlus2 className="w-3.5 h-3.5 text-cyan-400" />
                      )}
                      <span>{pushedId === project.id ? 'Added to Resume' : 'Add to Resume'}</span>
                    </button>

                    <button
                      type="button"
                      aria-label={`Delete ${project.title}`}
                      onClick={() => onDeleteProject(project.id)}
                      className="p-1.5 rounded-lg border border-white/10 text-slate-400 hover:text-red-400 hover:border-red-500/30 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Main Content Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-sm">
                  {/* Left Column: Problem, Objectives, Outcome, Resume Bullet */}
                  <div className="space-y-3.5">
                    <div>
                      <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-semibold mb-1">
                        Problem Statement
                      </p>
                      <p className="text-slate-300 text-xs leading-relaxed">{project.problemStatement}</p>
                    </div>

                    {project.objectives && project.objectives.length > 0 && (
                      <div>
                        <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-semibold mb-1">
                          Key Objectives
                        </p>
                        <ul className="list-disc pl-4 text-xs text-slate-300 space-y-1">
                          {project.objectives.map((obj, idx) => (
                            <li key={idx}>{obj}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div>
                      <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-semibold mb-1">
                        Architecture Blueprint
                      </p>
                      <p className="text-slate-300 text-xs leading-relaxed">{project.architectureSummary}</p>
                    </div>

                    {project.requiredSkills && project.requiredSkills.length > 0 && (
                      <p className="text-xs text-slate-400">
                        <span className="font-semibold text-slate-300">Target Skills:</span>{' '}
                        {project.requiredSkills.join(' · ')}
                      </p>
                    )}

                    {project.expectedOutcome && (
                      <div>
                        <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-semibold mb-1">
                          Deliverable Outcome
                        </p>
                        <p className="text-xs text-slate-300 leading-relaxed">{project.expectedOutcome}</p>
                      </div>
                    )}

                    {/* Resume Bullet Template */}
                    <div className="pt-2">
                      <div className="flex items-center justify-between mb-1.5">
                        <p className="text-[11px] font-mono uppercase tracking-wider text-cyan-400 font-semibold">
                          ATS-Optimized Resume Bullet
                        </p>
                        <button
                          type="button"
                          onClick={() => copyBullet(project.id, project.resumeBulletTemplate)}
                          className="inline-flex items-center gap-1 text-xs text-cyan-400 hover:text-cyan-300 transition-colors"
                        >
                          {copiedId === project.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copiedId === project.id ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                      <p className="p-3 rounded-xl bg-slate-900/80 border border-white/10 text-xs text-slate-200 leading-relaxed font-mono">
                        {project.resumeBulletTemplate}
                      </p>
                    </div>
                  </div>

                  {/* Right Column: Milestones & Links */}
                  <div className="space-y-4">
                    <div>
                      <div className="flex items-center justify-between text-xs font-semibold text-slate-300 mb-2.5">
                        <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                          Sprint Milestones
                        </span>
                        <span className="font-mono tabular-nums text-cyan-400 text-xs">
                          {doneCount}/{project.milestones.length} completed
                        </span>
                      </div>
                      <div className="space-y-2">
                        {project.milestones.map((ms) => (
                          <button
                            key={ms.id}
                            type="button"
                            onClick={() => toggleMilestone(project, ms.id)}
                            className="w-full flex items-start gap-3 text-left p-2.5 rounded-xl border border-white/5 hover:border-white/15 bg-white/[0.02] hover:bg-white/[0.05] transition-all"
                          >
                            {ms.completed ? (
                              <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                            ) : (
                              <Square className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                            )}
                            <span
                              className={`text-xs ${
                                ms.completed ? 'line-through text-slate-500' : 'text-slate-200'
                              }`}
                            >
                              {ms.label}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Repository & Demo Inputs */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-white/10">
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">GitHub Repository</label>
                        <input
                          type="url"
                          value={project.repoUrl || ''}
                          onChange={(e) => onUpdateProject({ ...project, repoUrl: e.target.value })}
                          placeholder="https://github.com/..."
                          className="w-full px-3 py-1.5 rounded-lg border border-white/10 bg-slate-900/80 text-xs text-slate-200 focus:outline-none focus:border-cyan-500/50"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">Live Demo / Deployment</label>
                        <input
                          type="url"
                          value={project.demoUrl || ''}
                          onChange={(e) => onUpdateProject({ ...project, demoUrl: e.target.value })}
                          placeholder="https://..."
                          className="w-full px-3 py-1.5 rounded-lg border border-white/10 bg-slate-900/80 text-xs text-slate-200 focus:outline-none focus:border-cyan-500/50"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
