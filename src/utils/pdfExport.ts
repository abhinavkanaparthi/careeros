import { jsPDF } from 'jspdf';
import { ResumeData, RoadmapPhase, StudentProfile } from '../types/career';

export function exportRoadmapPdf(profile: StudentProfile, roadmap: RoadmapPhase[]): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 48;
  const maxWidth = pageWidth - margin * 2;
  let y = 52;

  const addLine = (text: string, fontSize = 10, bold = false, color: [number, number, number] = [30, 41, 59]) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(fontSize);
    doc.setTextColor(color[0], color[1], color[2]);
    const lines = doc.splitTextToSize(text, maxWidth);
    for (const line of lines) {
      if (y > 770) {
        doc.addPage();
        y = 52;
      }
      doc.text(line, margin, y);
      y += fontSize * 1.42;
    }
  };

  addLine('CareerNova AI — Personalized Career Roadmap', 18, true, [15, 23, 42]);
  y += 4;
  addLine(
    `${profile.name} · ${profile.targetRole} · ${profile.educationStage} (${profile.weeklyHours} hrs/week)`,
    10,
    false,
    [71, 85, 105]
  );
  y += 14;

  roadmap.forEach((phase) => {
    addLine(`${phase.phaseTitle} (${phase.timeframe})`, 13, true, [30, 64, 175]);
    addLine(phase.objective, 10, false, [51, 65, 85]);
    y += 4;
    phase.tasks.forEach((task) => {
      const statusLabel =
        task.status === 'completed' ? '[Done]' : task.status === 'in_progress' ? '[In Progress]' : '[To Do]';
      addLine(`${statusLabel} ${task.title} (${task.category} · ${task.estimatedHours}h)`, 10, true, [15, 23, 42]);
      addLine(task.description, 9.5, false, [71, 85, 105]);
      y += 3;
    });
    y += 10;
  });

  doc.save(`${profile.name.toLowerCase().replace(/\s+/g, '-')}-careernova-roadmap.pdf`);
}

export function exportResumePdf(resume: ResumeData): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 46;
  const maxWidth = pageWidth - margin * 2;
  let y = 48;

  const checkPage = (needed = 24) => {
    if (y + needed > 780) {
      doc.addPage();
      y = 48;
    }
  };

  const addText = (
    text: string,
    fontSize: number,
    bold = false,
    color: [number, number, number] = [15, 23, 42]
  ) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(fontSize);
    doc.setTextColor(color[0], color[1], color[2]);
    const lines = doc.splitTextToSize(text, maxWidth);
    for (const line of lines) {
      checkPage(fontSize * 1.4);
      doc.text(line, margin, y);
      y += fontSize * 1.38;
    }
  };

  const addSectionHeading = (title: string) => {
    y += 8;
    checkPage(28);
    addText(title.toUpperCase(), 10, true, [30, 64, 175]);
    doc.setDrawColor(203, 213, 225);
    doc.line(margin, y - 6, pageWidth - margin, y - 6);
    y += 4;
  };

  addText(resume.fullName || 'Student Name', 19, true, [15, 23, 42]);
  addText(resume.headline, 10.5, false, [51, 65, 85]);
  addText(
    [resume.email, resume.phone, resume.location, resume.links].filter(Boolean).join('  ·  '),
    9,
    false,
    [71, 85, 105]
  );

  if (resume.summary) {
    addSectionHeading('Summary');
    addText(resume.summary, 9.5, false, [30, 41, 59]);
  }

  if (resume.education.length > 0) {
    addSectionHeading('Education');
    resume.education.forEach((edu) => {
      addText(`${edu.degree} — ${edu.institution} (${edu.graduation})`, 10, true);
      if (edu.highlights) addText(edu.highlights, 9.5, false, [71, 85, 105]);
      y += 3;
    });
  }

  if (resume.experiences.length > 0) {
    addSectionHeading('Experience & Leadership');
    resume.experiences.forEach((exp) => {
      addText(`${exp.title} · ${exp.organization} (${exp.period})`, 10, true);
      exp.bullets.forEach((b) => {
        if (b.trim()) addText(`• ${b}`, 9.5, false, [51, 65, 85]);
      });
      y += 4;
    });
  }

  if (resume.projects.length > 0) {
    addSectionHeading('Projects');
    resume.projects.forEach((proj) => {
      addText(`${proj.name} — ${proj.stack}`, 10, true);
      proj.bullets.forEach((b) => {
        if (b.trim()) addText(`• ${b}`, 9.5, false, [51, 65, 85]);
      });
      y += 4;
    });
  }

  if (resume.skills.length > 0) {
    addSectionHeading('Technical Skills');
    addText(resume.skills.join(', '), 9.5, false, [30, 41, 59]);
  }

  doc.save(`${(resume.fullName || 'resume').toLowerCase().replace(/\s+/g, '-')}-resume.pdf`);
}
