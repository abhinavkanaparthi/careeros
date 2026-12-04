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
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            AI Project Studio &amp; Portfolio
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Structured engineering blueprints tailored to {formatProfileField(profile.branch)} &amp;{' '}
            {formatProfileField(profile.targetRole)}, with custom project logging and milestone tracking.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCustomForm((v) => !v)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
        >
          {showCustomForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{showCustomForm ? 'Close Custom Form' : 'Add Custom Project'}</span>
        </button>
      </div>

      {showCustomForm && (
        <form
          onSubmit={handleAddCustomProject}
          className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] space-y-4"
        >
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Add Existing or Custom Project
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              placeholder="Project Title (e.g., Campus Bus Live Tracker)"
              className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
            />
            <input
              type="text"
              value={customStack}
              onChange={(e) => setCustomStack(e.target.value)}
              placeholder="Tech stack (comma-separated, e.g., React, Node.js, PostgreSQL)"
              className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
            />
            <select
              value={customDifficulty}
              onChange={(e) => setCustomDifficulty(e.target.value as ProjectBlueprint['difficulty'])}
              aria-label="Project Difficulty"
              className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
            >
              <option value="Starter">Starter</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Capstone">Capstone</option>
            </select>
            <select
              value={customStatus}
              onChange={(e) => setCustomStatus(e.target.value as ProjectBlueprint['status'])}
              aria-label="Project Status"
              className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
            >
              <option value="planned">Planned</option>
              <option value="building">In Progress</option>
              <option value="shipped">Shipped</option>
            </select>
          </div>
          <textarea
            rows={2}
            value={customProblem}
            onChange={(e) => setCustomProblem(e.target.value)}
            placeholder="What problem does this project solve?"
            className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={customObjectives}
              onChange={(e) => setCustomObjectives(e.target.value)}
              placeholder="Objectives (comma-separated)"
              className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
            />
            <input
              type="text"
              value={customOutcome}
              onChange={(e) => setCustomOutcome(e.target.value)}
              placeholder="Expected outcome"
              className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
            />
          </div>
          <div className="flex flex-col sm:flex-row gap-3 justify-between items-stretch sm:items-center">
            <input
              type="url"
              value={customRepo}
              onChange={(e) => setCustomRepo(e.target.value)}
              placeholder="Optional GitHub repository URL"
              className="flex-1 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
            />
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 whitespace-nowrap"
            >
              Save Project
            </button>
          </div>
        </form>
      )}

      <form
        onSubmit={handleGenerate}
        className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] flex flex-col sm:flex-row gap-3"
      >
        <input
          type="text"
          value={customPrompt}
          onChange={(e) => setCustomPrompt(e.target.value)}
          placeholder="Optional project theme (e.g., CLI developer tool, healthcare triage web app, SQL query analyzer)"
          className="flex-1 px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="submit"
          disabled={isGenerating || !profileReady}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
        >
          {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          <span>{isGenerating ? 'Designing Blueprints...' : 'Recommend 3 Projects'}</span>
        </button>
      </form>

      {error && (
        <div className="p-4 rounded-xl border border-red-300 dark:border-red-900/70 bg-red-50 dark:bg-red-950/40 text-red-800 dark:text-red-200 text-sm flex items-start gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <p>{error}</p>
        </div>
      )}

      {projects.length === 0 ? (
        <div className="p-12 text-center rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1526]">
          <FolderPlus className="w-9 h-9 text-slate-400 mx-auto mb-3" />
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">No project blueprints yet</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Recommend starter, intermediate, and capstone specs tailored to {formatProfileField(profile.targetRole)} or
            add your own.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {projects.map((project) => {
            const doneCount = project.milestones.filter((m) => m.completed).length;
            return (
              <article
                key={project.id}
                className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] space-y-5"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                      {project.difficulty} · {project.techStack.join(' · ')}
                    </p>
                    <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white mt-1">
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
                      className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs font-medium text-slate-800 dark:text-slate-200"
                    >
                      <option value="planned">Planned</option>
                      <option value="building">In Progress</option>
                      <option value="shipped">Shipped</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => pushToResume(project)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
                    >
                      {pushedId === project.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                      ) : (
                        <FilePlus2 className="w-3.5 h-3.5" />
                      )}
                      <span>{pushedId === project.id ? 'Added to Resume' : 'Add to Resume'}</span>
                    </button>

                    <button
                      type="button"
                      aria-label={`Delete ${project.title}`}
                      onClick={() => onDeleteProject(project.id)}
                      className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-400 hover:text-red-500 hover:border-red-300 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-sm">
                  <div className="space-y-3">
                    <div>
                      <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Problem Statement</p>
                      <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{project.problemStatement}</p>
                    </div>
                    {project.objectives && project.objectives.length > 0 && (
                      <div>
                        <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Objectives</p>
                        <ul className="list-disc pl-4 text-xs text-slate-600 dark:text-slate-400 space-y-1">
                          {project.objectives.map((obj, idx) => (
                            <li key={idx}>{obj}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    <div>
                      <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Architecture</p>
                      <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{project.architectureSummary}</p>
                    </div>
                    {project.requiredSkills && project.requiredSkills.length > 0 && (
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-semibold text-slate-700 dark:text-slate-300">Required Skills:</span>{' '}
                        {project.requiredSkills.join(' · ')}
                      </p>
                    )}
                    {project.expectedOutcome && (
                      <div>
                        <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Expected Outcome</p>
                        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{project.expectedOutcome}</p>
                      </div>
                    )}
                    <div className="pt-2">
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">Resume Bullet Template</p>
                        <button
                          type="button"
                          onClick={() => copyBullet(project.id, project.resumeBulletTemplate)}
                          className="inline-flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400 hover:underline"
                        >
                          {copiedId === project.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copiedId === project.id ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                      <p className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300">
                        {project.resumeBulletTemplate}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                        <span>Build Milestones</span>
                        <span className="font-mono tabular-nums text-slate-500">
                          {doneCount}/{project.milestones.length}
                        </span>
                      </div>
                      <div className="space-y-2">
                        {project.milestones.map((ms) => (
                          <button
                            key={ms.id}
                            type="button"
                            onClick={() => toggleMilestone(project, ms.id)}
                            className="w-full flex items-start gap-2.5 text-left p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-900/60 transition-colors"
                          >
                            {ms.completed ? (
                              <CheckSquare className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                            ) : (
                              <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                            )}
                            <span
                              className={`text-sm ${
                                ms.completed ? 'line-through text-slate-400 dark:text-slate-500' : 'text-slate-700 dark:text-slate-300'
                              }`}
                            >
                              {ms.label}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
                      <div>
                        <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Repository URL</label>
                        <input
                          type="url"
                          value={project.repoUrl || ''}
                          onChange={(e) => onUpdateProject({ ...project, repoUrl: e.target.value })}
                          placeholder="https://github.com/..."
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs text-slate-900 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Live Demo URL</label>
                        <input
                          type="url"
                          value={project.demoUrl || ''}
                          onChange={(e) => onUpdateProject({ ...project, demoUrl: e.target.value })}
                          placeholder="https://..."
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs text-slate-900 dark:text-white"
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
