import React, { useState } from 'react';
import { Download, Plus, Trash2, FileText, CheckCircle2, Sparkles } from 'lucide-react';
import { ResumeData } from '../../types/career';
import { exportResumePdf } from '../../utils/pdfExport';

interface ResumeBuilderViewProps {
  resume: ResumeData;
  onUpdateResume: (updated: ResumeData) => void;
}

export const ResumeBuilderView: React.FC<ResumeBuilderViewProps> = ({ resume, onUpdateResume }) => {
  const [skillInput, setSkillInput] = useState('');

  const updateField = <K extends keyof ResumeData>(key: K, value: ResumeData[K]) => {
    onUpdateResume({ ...resume, [key]: value });
  };

  const addSkill = () => {
    const trimmed = skillInput.trim();
    if (!trimmed) return;
    if (!resume.skills.includes(trimmed)) {
      updateField('skills', [...resume.skills, trimmed]);
    }
    setSkillInput('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] font-mono uppercase tracking-wider text-cyan-400 font-medium">
              Career Documents
            </span>
            <span className="text-slate-600">·</span>
            <span className="text-[11px] text-slate-400">Live A4 Paper Engine</span>
          </div>
          <h1 className="font-display text-2xl font-bold text-white tracking-tight">
            ATS-Optimized Resume Builder
          </h1>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl leading-relaxed">
            Real academic credentials, verifiable engineering projects, and leadership records with instant single-page PDF compilation.
          </p>
        </div>

        <button
          type="button"
          onClick={() => exportResumePdf(resume)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white text-sm font-semibold transition-all shadow-lg shadow-blue-500/25 whitespace-nowrap shrink-0"
        >
          <Download className="w-4 h-4" />
          <span>Download Resume PDF</span>
        </button>
      </div>

      {/* Resume Improvement Tips Banner */}
      <div className="p-4 sm:p-5 rounded-2xl border border-cyan-500/20 bg-gradient-to-r from-blue-950/40 via-indigo-950/30 to-[#081024] backdrop-blur-xl">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="w-4 h-4 text-cyan-400 shrink-0" />
          <p className="text-xs font-mono uppercase tracking-wider text-cyan-300 font-semibold">
            ATS &amp; Recruiter Quality Checklist
          </p>
        </div>
        <ul className="text-xs text-slate-300 space-y-1.5 list-disc pl-4 leading-relaxed">
          {resume.projects.length < 2 && (
            <li className="text-amber-300">
              Add at least 2 concrete projects from Build Projects Studio to provide technical proof of your skills.
            </li>
          )}
          {resume.projects.some((p) => p.bullets.some((b) => b.includes('['))) && (
            <li className="text-amber-300">
              Replace placeholder brackets like [problem] with measured outcomes before submitting applications.
            </li>
          )}
          {!resume.links.toLowerCase().includes('github') && (
            <li className="text-cyan-200">
              Include your GitHub profile URL in the links field so hiring managers can inspect live commits and code quality.
            </li>
          )}
          <li className="text-slate-300">
            Keep bullets action-verb led (e.g., Designed, Orchestrated, Optimized, Deployed) with measurable performance metrics.
          </li>
        </ul>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Editor Column */}
        <div className="xl:col-span-6 space-y-5">
          {/* Contact & Headline */}
          <section className="p-5 sm:p-6 rounded-2xl border border-white/10 bg-gradient-to-b from-[#0B1528]/80 to-[#060B18]/90 backdrop-blur-xl shadow-lg space-y-4">
            <h2 className="font-display text-base font-semibold text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-cyan-400" />
              <span>Header &amp; Professional Summary</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={resume.fullName}
                onChange={(e) => updateField('fullName', e.target.value)}
                placeholder="Full Legal Name"
                className="px-3.5 py-2.5 rounded-xl border border-white/10 bg-slate-900/80 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50"
              />
              <input
                type="text"
                value={resume.location}
                onChange={(e) => updateField('location', e.target.value)}
                placeholder="City, Country"
                className="px-3.5 py-2.5 rounded-xl border border-white/10 bg-slate-900/80 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50"
              />
              <input
                type="email"
                value={resume.email}
                onChange={(e) => updateField('email', e.target.value)}
                placeholder="Professional Email"
                className="px-3.5 py-2.5 rounded-xl border border-white/10 bg-slate-900/80 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50"
              />
              <input
                type="text"
                value={resume.phone}
                onChange={(e) => updateField('phone', e.target.value)}
                placeholder="Phone Number"
                className="px-3.5 py-2.5 rounded-xl border border-white/10 bg-slate-900/80 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50"
              />
            </div>
            <input
              type="text"
              value={resume.headline}
              onChange={(e) => updateField('headline', e.target.value)}
              placeholder="Headline (e.g. Computer Science Student · Systems & Cloud Engineer)"
              className="w-full px-3.5 py-2.5 rounded-xl border border-white/10 bg-slate-900/80 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50"
            />
            <input
              type="text"
              value={resume.links}
              onChange={(e) => updateField('links', e.target.value)}
              placeholder="Links (e.g. github.com/username · linkedin.com/in/username · portfolio.dev)"
              className="w-full px-3.5 py-2.5 rounded-xl border border-white/10 bg-slate-900/80 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50"
            />
            <textarea
              rows={3}
              value={resume.summary}
              onChange={(e) => updateField('summary', e.target.value)}
              placeholder="Concise 2–3 sentence executive summary..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-white/10 bg-slate-900/80 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50"
            />
          </section>

          {/* Education */}
          <section className="p-5 sm:p-6 rounded-2xl border border-white/10 bg-gradient-to-b from-[#0B1528]/80 to-[#060B18]/90 backdrop-blur-xl shadow-lg space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-white">Education</h2>
              <button
                type="button"
                onClick={() =>
                  updateField('education', [
                    ...resume.education,
                    { id: `edu-${Date.now()}`, institution: '', degree: '', graduation: '', highlights: '' },
                  ])
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-400 hover:text-cyan-300 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Education</span>
              </button>
            </div>
            {resume.education.map((edu, idx) => (
              <div key={edu.id} className="p-4 rounded-xl border border-white/5 bg-white/[0.02] space-y-2.5">
                <div className="flex justify-between items-center gap-2">
                  <input
                    type="text"
                    value={edu.institution}
                    onChange={(e) => {
                      const next = [...resume.education];
                      next[idx] = { ...edu, institution: e.target.value };
                      updateField('education', next);
                    }}
                    placeholder="University or College Name"
                    className="flex-1 px-3 py-1.5 rounded-lg border border-white/10 bg-slate-900/80 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50"
                  />
                  <button
                    type="button"
                    aria-label="Remove education item"
                    onClick={() => updateField('education', resume.education.filter((x) => x.id !== edu.id))}
                    className="text-slate-500 hover:text-red-400 p-1 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={edu.degree}
                    onChange={(e) => {
                      const next = [...resume.education];
                      next[idx] = { ...edu, degree: e.target.value };
                      updateField('education', next);
                    }}
                    placeholder="Degree &amp; Major (e.g. B.Tech Computer Science)"
                    className="px-3 py-1.5 rounded-lg border border-white/10 bg-slate-900/80 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50"
                  />
                  <input
                    type="text"
                    value={edu.graduation}
                    onChange={(e) => {
                      const next = [...resume.education];
                      next[idx] = { ...edu, graduation: e.target.value };
                      updateField('education', next);
                    }}
                    placeholder="Expected Graduation (e.g. May 2026)"
                    className="px-3 py-1.5 rounded-lg border border-white/10 bg-slate-900/80 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50"
                  />
                </div>
                <input
                  type="text"
                  value={edu.highlights}
                  onChange={(e) => {
                    const next = [...resume.education];
                    next[idx] = { ...edu, highlights: e.target.value };
                    updateField('education', next);
                  }}
                  placeholder="Relevant coursework or honors (e.g. Algorithms, GPA: 3.8/4.0)"
                  className="w-full px-3 py-1.5 rounded-lg border border-white/10 bg-slate-900/80 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50"
                />
              </div>
            ))}
          </section>

          {/* Experience & Leadership */}
          <section className="p-5 sm:p-6 rounded-2xl border border-white/10 bg-gradient-to-b from-[#0B1528]/80 to-[#060B18]/90 backdrop-blur-xl shadow-lg space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-white">Experience &amp; Leadership</h2>
              <button
                type="button"
                onClick={() =>
                  updateField('experiences', [
                    ...resume.experiences,
                    {
                      id: `exp-${Date.now()}`,
                      title: '',
                      organization: '',
                      period: '',
                      bullets: [''],
                    },
                  ])
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-400 hover:text-cyan-300 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Experience</span>
              </button>
            </div>
            {resume.experiences.length === 0 ? (
              <p className="text-xs text-slate-500 italic">No formal roles added yet. Click &quot;Add Experience&quot; to include internships, club leadership, or teaching assistantships.</p>
            ) : (
              resume.experiences.map((exp, idx) => (
                <div key={exp.id} className="p-4 rounded-xl border border-white/5 bg-white/[0.02] space-y-2.5">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={exp.title}
                      onChange={(e) => {
                        const next = [...resume.experiences];
                        next[idx] = { ...exp, title: e.target.value };
                        updateField('experiences', next);
                      }}
                      placeholder="Role Title (e.g., Software Engineering Intern)"
                      className="flex-1 px-3 py-1.5 rounded-lg border border-white/10 bg-slate-900/80 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50"
                    />
                    <button
                      type="button"
                      aria-label="Remove experience"
                      onClick={() => updateField('experiences', resume.experiences.filter((x) => x.id !== exp.id))}
                      className="text-slate-500 hover:text-red-400 p-1 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={exp.organization}
                      onChange={(e) => {
                        const next = [...resume.experiences];
                        next[idx] = { ...exp, organization: e.target.value };
                        updateField('experiences', next);
                      }}
                      placeholder="Organization / Company"
                      className="px-3 py-1.5 rounded-lg border border-white/10 bg-slate-900/80 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50"
                    />
                    <input
                      type="text"
                      value={exp.period}
                      onChange={(e) => {
                        const next = [...resume.experiences];
                        next[idx] = { ...exp, period: e.target.value };
                        updateField('experiences', next);
                      }}
                      placeholder="Duration (e.g., Jun 2024 – Aug 2024)"
                      className="px-3 py-1.5 rounded-lg border border-white/10 bg-slate-900/80 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50"
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={exp.bullets.join('\n')}
                    onChange={(e) => {
                      const next = [...resume.experiences];
                      next[idx] = { ...exp, bullets: e.target.value.split('\n') };
                      updateField('experiences', next);
                    }}
                    placeholder="Bullet points (one per line)..."
                    className="w-full px-3 py-1.5 rounded-lg border border-white/10 bg-slate-900/80 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50"
                  />
                </div>
              ))
            )}
          </section>

          {/* Projects */}
          <section className="p-5 sm:p-6 rounded-2xl border border-white/10 bg-gradient-to-b from-[#0B1528]/80 to-[#060B18]/90 backdrop-blur-xl shadow-lg space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-white">Technical Projects</h2>
              <button
                type="button"
                onClick={() =>
                  updateField('projects', [
                    ...resume.projects,
                    { id: `rproj-${Date.now()}`, name: '', stack: '', bullets: [''] },
                  ])
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-400 hover:text-cyan-300 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Project</span>
              </button>
            </div>
            {resume.projects.map((proj, idx) => (
              <div key={proj.id} className="p-4 rounded-xl border border-white/5 bg-white/[0.02] space-y-2.5">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={proj.name}
                    onChange={(e) => {
                      const next = [...resume.projects];
                      next[idx] = { ...proj, name: e.target.value };
                      updateField('projects', next);
                    }}
                    placeholder="Project Name (e.g. Distributed Task Queue)"
                    className="flex-1 px-3 py-1.5 rounded-lg border border-white/10 bg-slate-900/80 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50"
                  />
                  <button
                    type="button"
                    aria-label="Remove project"
                    onClick={() => updateField('projects', resume.projects.filter((x) => x.id !== proj.id))}
                    className="text-slate-500 hover:text-red-400 p-1 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <input
                  type="text"
                  value={proj.stack}
                  onChange={(e) => {
                    const next = [...resume.projects];
                    next[idx] = { ...proj, stack: e.target.value };
                    updateField('projects', next);
                  }}
                  placeholder="Tech Stack (e.g. Go, Redis, Docker, Prometheus)"
                  className="w-full px-3 py-1.5 rounded-lg border border-white/10 bg-slate-900/80 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50"
                />
                <textarea
                  rows={2}
                  value={proj.bullets.join('\n')}
                  onChange={(e) => {
                    const next = [...resume.projects];
                    next[idx] = { ...proj, bullets: e.target.value.split('\n') };
                    updateField('projects', next);
                  }}
                  placeholder="Key accomplishments and metrics (one bullet per line)..."
                  className="w-full px-3 py-1.5 rounded-lg border border-white/10 bg-slate-900/80 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50"
                />
              </div>
            ))}
          </section>

          {/* Skills */}
          <section className="p-5 sm:p-6 rounded-2xl border border-white/10 bg-gradient-to-b from-[#0B1528]/80 to-[#060B18]/90 backdrop-blur-xl shadow-lg space-y-3.5">
            <h2 className="font-display text-base font-semibold text-white">Technical Skills</h2>
            <p className="text-xs text-slate-400">
              Click any skill below to remove it, or add new core competencies.
            </p>
            <div className="flex flex-wrap gap-1.5">
              {resume.skills.map((skill) => (
                <button
                  key={skill}
                  type="button"
                  onClick={() => updateField('skills', resume.skills.filter((s) => s !== skill))}
                  className="px-2.5 py-1 rounded-lg border border-cyan-500/30 bg-cyan-950/30 text-xs text-cyan-300 hover:border-red-500/50 hover:bg-red-950/30 hover:text-red-300 transition-colors"
                >
                  {skill} ×
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addSkill();
                  }
                }}
                placeholder="Add skill (e.g. Docker, TypeScript, PyTorch)..."
                className="flex-1 px-3 py-2 rounded-xl border border-white/10 bg-slate-900/80 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50"
              />
              <button
                type="button"
                onClick={addSkill}
                className="px-4 py-2 rounded-xl border border-white/10 bg-white/[0.04] text-xs font-medium text-slate-200 hover:bg-white/[0.08] hover:border-cyan-500/30 transition-all"
              >
                Add
              </button>
            </div>
          </section>
        </div>

        {/* Live Single-Page Paper Sheet Preview */}
        <div className="xl:col-span-6 rounded-2xl border border-white/20 bg-white text-slate-900 p-8 sm:p-10 shadow-2xl relative">
          <div className="border-b border-slate-300 pb-4">
            <h2 className="font-display text-2xl font-bold text-slate-950 tracking-tight">
              {resume.fullName || 'Student Name'}
            </h2>
            <p className="text-sm font-semibold text-blue-900 mt-0.5">{resume.headline}</p>
            <p className="text-xs text-slate-600 mt-1.5 font-mono">
              {[resume.email, resume.phone, resume.location, resume.links].filter(Boolean).join(' · ')}
            </p>
          </div>

          {resume.summary && (
            <div className="mt-5">
              <h3 className="text-xs font-bold tracking-wider uppercase text-blue-900 border-b border-slate-200 pb-1 mb-2">
                Professional Summary
              </h3>
              <p className="text-xs text-slate-800 leading-relaxed">{resume.summary}</p>
            </div>
          )}

          {resume.education.length > 0 && (
            <div className="mt-5">
              <h3 className="text-xs font-bold tracking-wider uppercase text-blue-900 border-b border-slate-200 pb-1 mb-2">
                Education
              </h3>
              <div className="space-y-2.5">
                {resume.education.map((edu) => (
                  <div key={edu.id}>
                    <div className="flex justify-between items-baseline text-xs">
                      <span className="font-semibold text-slate-950">
                        {edu.degree} — {edu.institution}
                      </span>
                      <span className="text-slate-600 tabular-nums font-mono">{edu.graduation}</span>
                    </div>
                    {edu.highlights && <p className="text-xs text-slate-700 mt-0.5">{edu.highlights}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {resume.experiences.length > 0 && (
            <div className="mt-5">
              <h3 className="text-xs font-bold tracking-wider uppercase text-blue-900 border-b border-slate-200 pb-1 mb-2">
                Experience &amp; Leadership
              </h3>
              <div className="space-y-3">
                {resume.experiences.map((exp) => (
                  <div key={exp.id}>
                    <div className="flex justify-between items-baseline text-xs">
                      <span className="font-semibold text-slate-950">
                        {exp.title} · {exp.organization}
                      </span>
                      <span className="text-slate-600 tabular-nums font-mono">{exp.period}</span>
                    </div>
                    <ul className="list-disc pl-4 mt-1 space-y-0.5 text-xs text-slate-800">
                      {exp.bullets.filter(Boolean).map((b, i) => (
                        <li key={i}>{b}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}

          {resume.projects.length > 0 && (
            <div className="mt-5">
              <h3 className="text-xs font-bold tracking-wider uppercase text-blue-900 border-b border-slate-200 pb-1 mb-2">
                Engineering Projects
              </h3>
              <div className="space-y-3">
                {resume.projects.map((proj) => (
                  <div key={proj.id}>
                    <p className="text-xs font-semibold text-slate-950">
                      {proj.name} <span className="font-mono text-slate-600 font-normal">— {proj.stack}</span>
                    </p>
                    <ul className="list-disc pl-4 mt-1 space-y-0.5 text-xs text-slate-800">
                      {proj.bullets.filter(Boolean).map((b, i) => (
                        <li key={i}>{b}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}

          {resume.skills.length > 0 && (
            <div className="mt-5">
              <h3 className="text-xs font-bold tracking-wider uppercase text-blue-900 border-b border-slate-200 pb-1 mb-2">
                Technical Skills
              </h3>
              <p className="text-xs text-slate-800 leading-relaxed">{resume.skills.join(', ')}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
