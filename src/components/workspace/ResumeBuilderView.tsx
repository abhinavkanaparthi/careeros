import React, { useState } from 'react';
import { Download, Plus, Trash2 } from 'lucide-react';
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Resume Builder</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Edit your real academic, experience, and project records with live A4 preview and instant PDF download.
          </p>
        </div>

        <button
          type="button"
          onClick={() => exportResumePdf(resume)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
        >
          <Download className="w-4 h-4" />
          <span>Download Resume PDF</span>
        </button>
      </div>

      {/* Resume Improvement Tips */}
      <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526]">
        <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 mb-1.5">Resume Improvement Tips</p>
        <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1 list-disc pl-4">
          {resume.projects.length < 2 && (
            <li>Add at least 2 concrete projects from Build Projects Studio to strengthen technical proof.</li>
          )}
          {resume.projects.some((p) => p.bullets.some((b) => b.includes('['))) && (
            <li>Replace bracketed placeholders like [X] with real measured outcomes before exporting your PDF.</li>
          )}
          {!resume.links.includes('github') && (
            <li>Include your GitHub profile URL in Links so reviewers can inspect live code and commits.</li>
          )}
          <li>Keep descriptions concise, action-verb led, and strictly accurate to your actual coursework and builds.</li>
        </ul>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Editor Column */}
        <div className="xl:col-span-6 space-y-5">
          {/* Contact & Headline */}
          <section className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] space-y-4">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">Header & Summary</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={resume.fullName}
                onChange={(e) => updateField('fullName', e.target.value)}
                placeholder="Full Name"
                className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
              />
              <input
                type="text"
                value={resume.location}
                onChange={(e) => updateField('location', e.target.value)}
                placeholder="City, Country"
                className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
              />
              <input
                type="email"
                value={resume.email}
                onChange={(e) => updateField('email', e.target.value)}
                placeholder="Email"
                className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
              />
              <input
                type="text"
                value={resume.phone}
                onChange={(e) => updateField('phone', e.target.value)}
                placeholder="Phone"
                className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
              />
            </div>
            <input
              type="text"
              value={resume.headline}
              onChange={(e) => updateField('headline', e.target.value)}
              placeholder="Headline (e.g. CS Undergraduate · Full-Stack Engineer)"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
            />
            <input
              type="text"
              value={resume.links}
              onChange={(e) => updateField('links', e.target.value)}
              placeholder="Links (e.g. github.com/username · linkedin.com/in/username)"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
            />
            <textarea
              rows={3}
              value={resume.summary}
              onChange={(e) => updateField('summary', e.target.value)}
              placeholder="Concise 2–3 line professional summary..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
            />
          </section>

          {/* Education */}
          <section className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">Education</h2>
              <button
                type="button"
                onClick={() =>
                  updateField('education', [
                    ...resume.education,
                    { id: `edu-${Date.now()}`, institution: '', degree: '', graduation: '', highlights: '' },
                  ])
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Education</span>
              </button>
            </div>
            {resume.education.map((edu, idx) => (
              <div key={edu.id} className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 space-y-2.5">
                <div className="flex justify-between items-center gap-2">
                  <input
                    type="text"
                    value={edu.institution}
                    onChange={(e) => {
                      const next = [...resume.education];
                      next[idx] = { ...edu, institution: e.target.value };
                      updateField('education', next);
                    }}
                    placeholder="University / School"
                    className="flex-1 px-3 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs"
                  />
                  <button
                    type="button"
                    aria-label="Remove education item"
                    onClick={() => updateField('education', resume.education.filter((x) => x.id !== edu.id))}
                    className="text-slate-400 hover:text-red-500 p-1"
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
                    placeholder="Degree & Major"
                    className="px-3 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs"
                  />
                  <input
                    type="text"
                    value={edu.graduation}
                    onChange={(e) => {
                      const next = [...resume.education];
                      next[idx] = { ...edu, graduation: e.target.value };
                      updateField('education', next);
                    }}
                    placeholder="Graduation Date"
                    className="px-3 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs"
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
                  placeholder="Relevant coursework or academic honors"
                  className="w-full px-3 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs"
                />
              </div>
            ))}
          </section>

          {/* Projects */}
          <section className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">Projects</h2>
              <button
                type="button"
                onClick={() =>
                  updateField('projects', [
                    ...resume.projects,
                    { id: `rproj-${Date.now()}`, name: '', stack: '', bullets: [''] },
                  ])
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Project</span>
              </button>
            </div>
            {resume.projects.map((proj, idx) => (
              <div key={proj.id} className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 space-y-2.5">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={proj.name}
                    onChange={(e) => {
                      const next = [...resume.projects];
                      next[idx] = { ...proj, name: e.target.value };
                      updateField('projects', next);
                    }}
                    placeholder="Project Name"
                    className="flex-1 px-3 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs"
                  />
                  <button
                    type="button"
                    aria-label="Remove project"
                    onClick={() => updateField('projects', resume.projects.filter((x) => x.id !== proj.id))}
                    className="text-slate-400 hover:text-red-500 p-1"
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
                  placeholder="Tech Stack"
                  className="w-full px-3 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs"
                />
                <textarea
                  rows={2}
                  value={proj.bullets.join('\n')}
                  onChange={(e) => {
                    const next = [...resume.projects];
                    next[idx] = { ...proj, bullets: e.target.value.split('\n') };
                    updateField('projects', next);
                  }}
                  placeholder="One bullet per line..."
                  className="w-full px-3 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs"
                />
              </div>
            ))}
          </section>

          {/* Skills */}
          <section className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] space-y-3">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">Technical Skills</h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Click any skill below to remove it, or add a new skill.
            </p>
            <div className="flex flex-wrap gap-2">
              {resume.skills.map((skill) => (
                <button
                  key={skill}
                  type="button"
                  onClick={() => updateField('skills', resume.skills.filter((s) => s !== skill))}
                  className="px-2.5 py-1 rounded border border-slate-300 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 hover:border-red-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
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
                placeholder="Add skill..."
                className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs"
              />
              <button
                type="button"
                onClick={addSkill}
                className="px-3.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Add
              </button>
            </div>
          </section>
        </div>

        {/* Live Single-Page Paper Sheet Preview */}
        <div className="xl:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white text-slate-900 p-8 sm:p-10 shadow-sm">
          <div className="border-b border-slate-300 pb-4">
            <h2 className="font-display text-2xl font-bold text-slate-900">{resume.fullName || 'Your Name'}</h2>
            <p className="text-sm font-medium text-slate-700 mt-0.5">{resume.headline}</p>
            <p className="text-xs text-slate-500 mt-1.5">
              {[resume.email, resume.phone, resume.location, resume.links].filter(Boolean).join(' · ')}
            </p>
          </div>

          {resume.summary && (
            <div className="mt-5">
              <h3 className="text-xs font-bold tracking-wider uppercase text-blue-800 border-b border-slate-200 pb-1 mb-2">
                Summary
              </h3>
              <p className="text-xs text-slate-700 leading-relaxed">{resume.summary}</p>
            </div>
          )}

          {resume.education.length > 0 && (
            <div className="mt-5">
              <h3 className="text-xs font-bold tracking-wider uppercase text-blue-800 border-b border-slate-200 pb-1 mb-2">
                Education
              </h3>
              <div className="space-y-2.5">
                {resume.education.map((edu) => (
                  <div key={edu.id}>
                    <div className="flex justify-between items-baseline text-xs">
                      <span className="font-semibold text-slate-900">
                        {edu.degree} — {edu.institution}
                      </span>
                      <span className="text-slate-500 tabular-nums">{edu.graduation}</span>
                    </div>
                    {edu.highlights && <p className="text-xs text-slate-600 mt-0.5">{edu.highlights}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {resume.experiences.length > 0 && (
            <div className="mt-5">
              <h3 className="text-xs font-bold tracking-wider uppercase text-blue-800 border-b border-slate-200 pb-1 mb-2">
                Experience & Leadership
              </h3>
              <div className="space-y-3">
                {resume.experiences.map((exp) => (
                  <div key={exp.id}>
                    <div className="flex justify-between items-baseline text-xs">
                      <span className="font-semibold text-slate-900">
                        {exp.title} · {exp.organization}
                      </span>
                      <span className="text-slate-500 tabular-nums">{exp.period}</span>
                    </div>
                    <ul className="list-disc pl-4 mt-1 space-y-0.5 text-xs text-slate-700">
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
              <h3 className="text-xs font-bold tracking-wider uppercase text-blue-800 border-b border-slate-200 pb-1 mb-2">
                Projects
              </h3>
              <div className="space-y-3">
                {resume.projects.map((proj) => (
                  <div key={proj.id}>
                    <p className="text-xs font-semibold text-slate-900">
                      {proj.name} <span className="font-normal text-slate-500">— {proj.stack}</span>
                    </p>
                    <ul className="list-disc pl-4 mt-1 space-y-0.5 text-xs text-slate-700">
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
              <h3 className="text-xs font-bold tracking-wider uppercase text-blue-800 border-b border-slate-200 pb-1 mb-2">
                Technical Skills
              </h3>
              <p className="text-xs text-slate-700 leading-relaxed">{resume.skills.join(', ')}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
