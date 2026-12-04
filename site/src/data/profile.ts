import type { Chapter, RoadmapTopic, TimelineEntry } from './types';

/**
 * Every fact here is taken from Hardik's resume, his public GitHub repositories
 * or the earlier portfolio. Nothing is estimated. Edit here, not in components.
 */
export const PROFILE = {
  name: 'Hardik Jain',
  nameJp: 'ハーディク・ジェイン',
  roles: ['AI / ML Engineer', 'Software Developer'],
  tagline: 'Building intelligent systems.',
  location: 'Jalandhar, Punjab, India',
  email: 'hardikjain9855@gmail.com',
  github: 'https://github.com/harry9855',
  githubUser: 'harry9855',
  linkedin: 'https://www.linkedin.com/in/hardik-jain-1050hj/',
  kaggle: 'https://www.kaggle.com/hardikjain9855',
  /** Served from public/. Must be a version WITHOUT a phone number. */
  resumePath: 'resume.pdf',
  education: {
    degree: 'B.Tech, Electronics and Computer Engineering',
    school: 'Guru Nanak Dev University, Jalandhar',
    years: '2022 — 2026',
    cgpa: '8.26 / 10',
  },
  summary:
    'Fresher focused on data analysis and machine learning in Python and SQL. I build the whole path: ingest and clean data, engineer features, train and cross-validate models against a baseline, then serve the results through an API. I back that with backend engineering in Java and Spring Boot and systems work in C++.',
  interests: ['Machine learning', 'Generative AI', 'Agentic AI', 'Backend systems', 'Market data'],
  seeking: 'AI/ML Engineer, Data Scientist and ML / GenAI internship roles',
} as const;

export const CHAPTERS: Chapter[] = [
  { id: 'awakening', n: '01', title: 'The Awakening', short: 'Hero', jp: '覚醒' },
  { id: 'captain', n: '02', title: 'The Captain', short: 'About', jp: '船長' },
  { id: 'arsenal', n: '03', title: 'The Arsenal', short: 'Skills', jp: '武器庫' },
  { id: 'missions', n: '04', title: 'The Missions', short: 'Projects', jp: '任務' },
  { id: 'engine', n: '05', title: 'The Engine Room', short: 'Architecture', jp: '機関室' },
  { id: 'logbook', n: '06', title: 'The Logbook', short: 'GitHub', jp: '航海日誌' },
  { id: 'horizon', n: '07', title: 'The Next Horizon', short: 'Learning', jp: '地平線' },
  { id: 'voyage', n: '08', title: 'The Final Voyage', short: 'Contact', jp: '航海' },
];

/** Dated only where the date is actually known (repo history, resume). */
export const TIMELINE: TimelineEntry[] = [
  { when: '2022', title: 'Joined Guru Nanak Dev University', detail: 'B.Tech in Electronics and Computer Engineering.', color: '#8B5CF6' },
  { when: '2023', title: 'First builds in Python and the web', detail: 'Banking-management app in Python, responsive websites, first ML experiments.', color: '#39D5FF' },
  { when: '2024', title: '2nd of 100+ at Apeejay SPARK', detail: 'Competitive programming contest. Also shipped a C++ billing system.', color: '#F59E0B' },
  { when: '2025', title: 'Systems work in C++', detail: 'Low-latency trading engine, IntelliProfiler and AlgoVault, all public on GitHub.', color: '#F04438' },
  { when: '2026', title: 'ARGUS and Challan Refund', detail: 'End-to-end ML platform for Indian markets; co-developing a Spring Boot legal-tech backend.', color: '#39D5FF' },
  { when: '2026', title: 'Graduation · CGPA 8.26', detail: 'Now focused on generative and agentic AI.', color: '#8B5CF6' },
];

export const ACHIEVEMENTS = [
  { value: 300, suffix: '+', label: 'DSA problems solved', detail: 'LeetCode and GeeksforGeeks', color: '#F59E0B' },
  { value: 2, suffix: 'nd', label: 'Apeejay SPARK 2024', detail: 'out of 100+ participants', color: '#8B5CF6' },
  { value: 100, suffix: '+', label: 'Students trained', detail: 'C++ bootcamp I ran', color: '#39D5FF' },
  { value: 500, suffix: '+', label: 'Participants scheduled', detail: 'automated GNDU Sports Meet scheduling', color: '#F04438' },
] as const;

export const ROADMAP: RoadmapTopic[] = [
  { id: 'numpy', title: 'NumPy', status: 'done', detail: 'Vectorised feature computation in ARGUS.', items: ['Arrays & broadcasting', 'Rolling windows'] },
  { id: 'pandas', title: 'Pandas', status: 'done', detail: 'Cleaning 1,000+ market records into time series.', items: ['Cleaning', 'Joins', 'Time series'] },
  { id: 'analysis', title: 'Data Analysis', status: 'done', detail: 'EDA of price and volume behaviour drove feature selection.', items: ['EDA', 'Matplotlib', 'Statistics'] },
  { id: 'ml', title: 'Machine Learning', status: 'done', detail: 'Regression and classification, cross-validated against a baseline.', items: ['scikit-learn', 'XGBoost', 'LightGBM'] },
  { id: 'math', title: 'Mathematics for ML', status: 'learning', detail: 'Statistics in use; linear algebra and probability in depth now.', items: ['Linear algebra', 'Probability', 'Optimisation'] },
  { id: 'dl', title: 'Deep Learning', status: 'learning', detail: 'Neural networks from first principles, then PyTorch.', items: ['PyTorch', 'Backprop', 'CNN / RNN'] },
  { id: 'genai', title: 'Generative AI', status: 'learning', detail: 'Local LLMs already used through Ollama; now transformers and RAG.', items: ['Transformers', 'RAG', 'LangChain'] },
  { id: 'agentic', title: 'Agentic AI', status: 'learning', detail: 'Tool-using agents with state and memory.', items: ['LangGraph', 'Tool calling', 'MCP'] },
  { id: 'cv', title: 'Computer Vision', status: 'planned', detail: 'Detection models for a traffic-violation project.', items: ['OpenCV', 'YOLO'] },
];

/** Major builds planned after the learning stages above. All are PLANNED: no code exists yet. */
export const PLANNED_BUILDS = [
  { title: 'ARGUS Agents', detail: 'Multi-agent market-research assistant on top of ARGUS: planner, data, news and report agents.', stack: ['LangGraph', 'Tool calling', 'RAG', 'FastAPI'], proves: 'Agentic orchestration', color: '#8B5CF6' },
  { title: 'DocMind RAG', detail: 'Production RAG over PDFs: hybrid search, re-ranking, citations and RAGAS evaluation.', stack: ['LlamaIndex', 'pgvector', 'Re-ranker', 'RAGAS'], proves: 'Retrieval quality, measured', color: '#39D5FF' },
  { title: 'LoRA Fine-tune Lab', detail: 'Fine-tune a small open LLM with QLoRA on a domain dataset; benchmark against the base model.', stack: ['PyTorch', 'Hugging Face', 'PEFT', 'W&B'], proves: 'Training and evaluation', color: '#F59E0B' },
  { title: 'MCP Toolkit', detail: 'MCP servers that give AI agents safe access to SQL databases, files and APIs.', stack: ['MCP', 'Python', 'PostgreSQL', 'Docker'], proves: 'Agent tooling', color: '#8B5CF6' },
  { title: 'Challan Vision', detail: 'Detect traffic violations from road video with YOLO, feeding the Challan Refund backend.', stack: ['YOLO', 'OpenCV', 'PyTorch', 'Spring Boot'], proves: 'Computer vision in a real system', color: '#F04438' },
  { title: 'MLOps Pipeline', detail: 'End-to-end ML service: tracked experiments, versioned data, CI/CD and drift monitoring.', stack: ['MLflow', 'DVC', 'FastAPI', 'GitHub Actions'], proves: 'Shipping models to production', color: '#39D5FF' },
] as const;
