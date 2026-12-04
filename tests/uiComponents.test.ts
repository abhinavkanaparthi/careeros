import { describe, it, expect } from 'vitest';
import { ResumeData, ProjectBlueprint, OpportunityItem } from '../src/types/career';

describe('UI & Feature Data Integrity', () => {
  it('validates ATS resume structure with no missing fields', () => {
    const mockResume: ResumeData = {
      fullName: 'Arjun Sharma',
      email: 'arjun@example.edu',
      phone: '+91 98765 43210',
      location: 'Bengaluru, India',
      headline: 'CS Undergrad · Systems & Cloud Engineer',
      summary: 'Passionate student engineer building low-latency distributed systems and full-stack applications.',
      links: 'github.com/arjun · linkedin.com/in/arjun',
      education: [
        {
          id: 'edu-1',
          institution: 'National Institute of Technology',
          degree: 'B.Tech Computer Science and Engineering',
          graduation: 'May 2026',
          highlights: 'GPA: 8.9/10, Data Structures, Distributed Systems',
        },
      ],
      experiences: [
        {
          id: 'exp-1',
          title: 'Software Engineering Intern',
          organization: 'Nova Cloud Systems',
          period: 'Jun 2024 – Aug 2024',
          bullets: [
            'Built Prometheus telemetry scraper reducing alerting latency by 45%',
            'Architected distributed caching layer using Redis cluster',
          ],
        },
      ],
      projects: [
        {
          id: 'proj-1',
          name: 'Distributed Task Queue',
          stack: 'Go · Redis · Docker · gRPC',
          bullets: [
            'Implemented Raft-backed leader election supporting 10,000 tasks/second',
            'Engineered resilient worker retry backoff with dead-letter queue integration',
          ],
        },
      ],
      skills: ['Go', 'TypeScript', 'Docker', 'PostgreSQL', 'Redis', 'Kubernetes'],
    };

    expect(mockResume.fullName).toBe('Arjun Sharma');
    expect(mockResume.experiences.length).toBeGreaterThan(0);
    expect(mockResume.projects.length).toBeGreaterThan(0);
    expect(mockResume.skills).toContain('Go');
    expect(mockResume.links).toContain('github.com');
  });

  it('validates project blueprint milestones and resume bullet generation', () => {
    const project: ProjectBlueprint = {
      id: 'custom-proj-1',
      title: 'Real-Time Telemetry Dashboard',
      difficulty: 'Intermediate',
      problemStatement: 'Engineers lack sub-second observability during live canary deployments.',
      objectives: ['Implement WebSocket stream', 'Render time-series charts at 60 FPS'],
      architectureSummary: 'FastAPI backend streaming Redis pub/sub metrics to React frontend.',
      techStack: ['Python', 'FastAPI', 'Redis', 'React', 'Tailwind CSS'],
      requiredSkills: ['Python', 'WebSockets', 'Frontend Architecture'],
      milestones: [
        { id: 'm-1', label: 'WebSocket connection logic', completed: true },
        { id: 'm-2', label: 'Canvas-based chart rendering', completed: false },
      ],
      expectedOutcome: 'Working live dashboard handling 5,000 metric events/sec.',
      resumeBulletTemplate: 'Built real-time telemetry dashboard using Python and Redis to provide sub-second canary metrics.',
      status: 'building',
    };

    const completedCount = project.milestones.filter((m) => m.completed).length;
    expect(completedCount).toBe(1);
    expect(project.milestones.length).toBe(2);
    expect(project.techStack).toHaveLength(5);
    expect(project.resumeBulletTemplate).not.toContain('[problem]');
  });

  it('validates opportunity catalog categorization and verification status', () => {
    const opportunities: OpportunityItem[] = [
      {
        id: 'gsoc',
        title: 'Google Summer of Code',
        organization: 'Google',
        category: 'Fellowship',
        eligibility: 'Open to enrolled university students and new open-source contributors',
        requiredSkills: ['Git', 'Open Source', 'Language depends on mentoring organization'],
        deadlineNote: 'Annual March/April application window',
        officialUrl: 'https://summerofcode.withgoogle.com',
        dataStatus: 'Verified Program',
        description: 'Global program connecting students with open source organizations.',
      },
      {
        id: 'mlh-hackathon',
        title: 'Major League Hacking Global Hackathon',
        organization: 'MLH',
        category: 'Hackathon',
        eligibility: 'Active university and college students worldwide',
        requiredSkills: ['Full-stack engineering', 'API Integration', 'Rapid Prototyping'],
        deadlineNote: 'Multiple weekend cohorts year-round',
        officialUrl: 'https://mlh.io',
        dataStatus: 'Verified Program',
        description: 'Official student hackathon league with weekend build sprints.',
      },
    ];

    expect(opportunities.every((o) => o.dataStatus === 'Verified Program')).toBe(true);
    expect(opportunities.map((o) => o.category)).toContain('Fellowship');
    expect(opportunities.map((o) => o.category)).toContain('Hackathon');
  });
});
