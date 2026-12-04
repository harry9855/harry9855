import type { Skill, SkillGroup } from './types';

export const SKILL_GROUPS: SkillGroup[] = [
  { id: 'programming', label: 'Programming', jp: '言語', color: '#F59E0B' },
  { id: 'ml', label: 'AI / Machine Learning', jp: '機械学習', color: '#8B5CF6' },
  { id: 'backend', label: 'Backend', jp: '基盤', color: '#39D5FF' },
  { id: 'tools', label: 'Tools', jp: '道具', color: '#F4F2FA' },
  { id: 'automation', label: 'Automation', jp: '自動化', color: '#F04438' },
];

/**
 * Status rule: "done" only where a project or the resume shows real use.
 * n8n, Gumloop, PyTorch and OpenCV have no public project yet, so they are
 * marked learning / planned until one exists.
 */
export const SKILLS: Skill[] = [
  { id: 'cpp', name: 'C++', group: 'programming', status: 'done', note: 'Trading engine, profiler, chat server and DSA practice.', links: ['python', 'git'], projects: ['trading', 'profiler', 'chat', 'algovault'] },
  { id: 'python', name: 'Python', group: 'programming', status: 'done', note: 'Main language for data work and the ARGUS ML engine.', links: ['numpy', 'pandas', 'sklearn', 'pytorch'], projects: ['argus'] },
  { id: 'java', name: 'Java', group: 'programming', status: 'done', note: 'Java 21 for the Challan Refund backend.', links: ['spring', 'maven'], projects: ['challan'] },

  { id: 'numpy', name: 'NumPy', group: 'ml', status: 'done', note: 'Vectorised indicator and feature computation.', links: ['pandas', 'sklearn'], projects: ['argus'] },
  { id: 'pandas', name: 'Pandas', group: 'ml', status: 'done', note: 'Cleaning and shaping market time series.', links: ['sklearn', 'postgres'], projects: ['argus'] },
  { id: 'sklearn', name: 'scikit-learn', group: 'ml', status: 'done', note: 'Regression and classification models with cross-validation.', links: ['pytorch'], projects: ['argus'] },
  { id: 'pytorch', name: 'PyTorch', group: 'ml', status: 'learning', note: 'Learning now for deep learning and transformers.', links: ['opencv'], projects: [] },
  { id: 'opencv', name: 'OpenCV', group: 'ml', status: 'planned', note: 'Planned for a traffic-violation vision project.', links: [], projects: [] },

  { id: 'spring', name: 'Spring Boot', group: 'backend', status: 'done', note: 'Spring Boot 3 modular monolith with Spring Modulith.', links: ['rest', 'postgres', 'docker'], projects: ['challan'] },
  { id: 'rest', name: 'REST APIs', group: 'backend', status: 'done', note: 'SQL-backed endpoints in ARGUS; module APIs in Challan Refund.', links: ['postman', 'postgres'], projects: ['argus', 'challan'] },
  { id: 'mysql', name: 'MySQL', group: 'backend', status: 'done', note: 'Relational modelling and SQL queries.', links: ['postgres'], projects: [] },
  { id: 'postgres', name: 'PostgreSQL', group: 'backend', status: 'done', note: 'Schema design, Flyway migrations, market-data storage.', links: ['docker'], projects: ['argus', 'challan'] },

  { id: 'git', name: 'Git', group: 'tools', status: 'done', note: 'Version control for every project on GitHub.', links: ['docker'], projects: ['argus', 'challan', 'trading', 'profiler', 'algovault'] },
  { id: 'docker', name: 'Docker', group: 'tools', status: 'done', note: 'Docker Compose for Postgres and Redis; ARGUS container setup.', links: [], projects: ['argus', 'challan'] },
  { id: 'postman', name: 'Postman', group: 'tools', status: 'done', note: 'Testing and documenting REST endpoints.', links: [], projects: ['challan'] },
  { id: 'maven', name: 'Maven', group: 'tools', status: 'done', note: 'Build and dependency management for Spring Boot.', links: [], projects: ['challan'] },

  { id: 'n8n', name: 'n8n', group: 'automation', status: 'learning', note: 'Workflow automation; no public project yet.', links: ['gumloop', 'rest'], projects: [] },
  { id: 'gumloop', name: 'Gumloop', group: 'automation', status: 'learning', note: 'AI workflow automation; no public project yet.', links: ['python'], projects: [] },
];
