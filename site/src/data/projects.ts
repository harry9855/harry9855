import type { PipelineStage, Project } from './types';

const GH = 'https://github.com/harry9855/';

export const ARGUS_REPO = GH + 'Argus-AI-Based-Stock-Market-Forecasting-and-Intelligence-System';

/** Flagship. Scope from the repo README; numbers from the resume's own evaluation. */
export const ARGUS = {
  name: 'ARGUS',
  jp: 'アーガス',
  tagline: 'AI market-intelligence terminal for Indian equities',
  problem:
    'Retail investors get raw prices, not reasons. ARGUS asks whether one application can help a user observe the market, analyse a stock, test trades without real money, get alerts and ask an AI assistant for context, with every prediction carrying a confidence, risk level, stop loss and targets.',
  status:
    'Built and run locally. The public repository currently holds the README, run guide and Docker setup; the application source is not published yet.',
  evaluation: {
    accuracy: 64,
    baseline: 50,
    maeReduction: 18,
    method:
      'Directional accuracy and mean absolute error from my own cross-validated evaluation of the scikit-learn models (compared across folds, not a single split). References: a 50% coin-flip guess for direction and a naive baseline for MAE. Past performance on historical data says nothing about future returns.',
  },
  stack: ['Python', 'FastAPI', 'Pandas', 'NumPy', 'scikit-learn', 'XGBoost', 'SQLAlchemy', 'PostgreSQL', 'ChromaDB', 'Ollama', 'Next.js', 'TypeScript', 'Docker'],
  features: [
    { title: 'Market dashboard', text: 'Index quotes, watchlist with WebSocket ticks, gainers / losers and a sector heatmap.' },
    { title: 'AI predictions', text: 'Intraday, swing and investment horizons, each with entry, stop loss, targets and a quality score.' },
    { title: 'Technical analysis', text: 'RSI, MACD, Bollinger Bands, EMA, ADX, OBV and support / resistance zones read together.' },
    { title: 'RAG assistant', text: 'Local Qwen 2.5 via Ollama with a ChromaDB store; falls back to deterministic summaries offline.' },
    { title: 'Model monitor', text: 'Every prediction is stored and scored after its horizon; retraining is accepted only if metrics improve.' },
    { title: 'Paper trading', text: 'Virtual cash, holdings, unrealised P&L and allocation charts. No real money involved.' },
  ],
  future: ['Backtesting engine with historical trade simulation', 'Authentication and multi-user support', 'Redis cache layer and PostgreSQL in production', 'LightGBM and CatBoost in the ensemble', 'Publishing the application source'],
};

export const ARGUS_PIPELINE: PipelineStage[] = [
  {
    id: 'sources', title: 'Data Sources', jp: '源', status: 'built',
    description: 'Where every number in ARGUS starts.',
    input: 'yfinance OHLCV, NSE options chain, news APIs (optional)',
    processing: 'Scheduled pulls; NSE scraper for PCR, max pain and open interest',
    output: 'Raw quotes, candles, options snapshots, headlines',
    tech: ['yfinance', 'NSE scraper', 'APScheduler'],
  },
  {
    id: 'ingest', title: 'Data Ingestion', jp: '取込', status: 'built',
    description: 'Turns raw pulls into stored, queryable history.',
    input: 'Raw market data',
    processing: 'Clean, de-duplicate and persist 1,000+ historical records as time series',
    output: 'Structured tables via SQLAlchemy',
    tech: ['Pandas', 'SQLAlchemy', 'PostgreSQL'],
  },
  {
    id: 'process', title: 'Data Processing', jp: '処理', status: 'built',
    description: 'Prepares clean, aligned series for modelling.',
    input: 'Stored OHLCV and context tables',
    processing: 'Missing-value handling, calendar alignment, returns and log-returns',
    output: 'Model-ready frames per symbol and horizon',
    tech: ['Pandas', 'NumPy'],
  },
  {
    id: 'features', title: 'Feature Engineering', jp: '特徴', status: 'built',
    description: 'Indicators chosen through exploratory analysis of price and volume.',
    input: 'Model-ready frames',
    processing: 'Moving averages, RSI, MACD, volatility, Bollinger, OBV, market regime, news sentiment scores',
    output: '15+ indicator features in the evaluated model (the README documents a larger set in the current engine)',
    tech: ['NumPy', 'Pandas'],
  },
  {
    id: 'train', title: 'Model Training', jp: '学習', status: 'built',
    description: 'Several learners combined rather than one model trusted blindly.',
    input: 'Features + BULLISH / BEARISH labels from forward returns',
    processing: 'Regression and classification models; XGBoost and Random Forest with a Ridge meta-stacker',
    output: 'Versioned model artifacts in a registry',
    tech: ['scikit-learn', 'XGBoost'],
  },
  {
    id: 'evaluate', title: 'Model Evaluation', jp: '評価', status: 'built',
    description: 'Measured against references, never on the training data.',
    input: 'Held-out folds',
    processing: 'Cross-validation / walk-forward splits to prevent leakage; compare with coin-flip and naive baselines',
    output: '64% directional accuracy, 18% lower MAE than baseline',
    tech: ['scikit-learn', 'TimeSeriesSplit'],
  },
  {
    id: 'predict', title: 'Prediction', jp: '予測', status: 'built',
    description: 'A probability becomes an explainable signal.',
    input: 'Latest features for a symbol and horizon',
    processing: 'p_bull thresholds map to BUY / NO TRADE / SELL with confidence, stop loss and targets; local LLM writes a plain-language summary',
    output: 'Signal + reasoning, stored for later scoring',
    tech: ['FastAPI', 'Ollama'],
  },
  {
    id: 'paper', title: 'Paper Trading', jp: '模擬', status: 'built',
    description: 'Test ideas with virtual cash, never real money.',
    input: 'Signals and user orders',
    processing: 'Virtual cash ledger, positions, trades and P&L; a historical backtesting engine is planned next',
    output: 'Portfolio state and analytics',
    tech: ['FastAPI', 'SQLAlchemy', 'Next.js'],
  },
];

/** Private repo: only implemented parts are listed as built. */
export const CHALLAN = {
  name: 'Challan Refund',
  jp: '罰金返金',
  tagline: 'Legal-tech marketplace backend for contesting traffic challans',
  problem:
    'Contesting a traffic challan means paperwork, an advocate and waiting with no visibility. The platform lets a customer file a contest, matches it to a verified advocate and tracks the case through to the authority\'s order.',
  role: 'Co-developing the backend (team project, private repository).',
  status: 'In development. Not live for customers yet; payments and file storage are still being built.',
  stack: ['Java 21', 'Spring Boot 3', 'Spring Modulith', 'PostgreSQL', 'Flyway', 'Redis', 'JWT', 'Docker Compose', 'Testcontainers'],
  modules: [
    { id: 'user', label: 'User & auth' },
    { id: 'customer', label: 'Customer' },
    { id: 'vehicle', label: 'Vehicle' },
    { id: 'challan', label: 'Challan' },
    { id: 'case', label: 'Case' },
    { id: 'advocate', label: 'Advocate' },
    { id: 'notification', label: 'Notification' },
  ],
  built: [
    'Modular monolith of 7 domain modules; boundaries enforced by Spring Modulith architecture tests',
    'Event-driven cross-module flows through transactional domain events',
    'Advocate verification workflow: document upload, multi-state status machine, staff review endpoints',
    'JWT authentication with Redis-backed refresh-token rotation',
    'Redis also backs caching, rate limiting and distributed locks',
    'PostgreSQL schema versioned with Flyway migrations; Testcontainers integration tests',
  ],
  inProgress: ['Payment gateway integration behind a provider interface (paid only on a verified webhook)', 'Evidence and document storage on S3', 'SMS delivery for OTPs'],
  scale: [
    'Starts as one modular monolith on a single server with Docker Compose; modules can be split out later because boundaries are already enforced.',
    'Redis kept in Docker to control cost; move to a managed Redis only when a second backend instance is needed.',
    'Idempotent, signature-checked payment webhooks so retries never double-charge.',
  ],
  authFlow: ['Login request', 'OTP issued (rate-limited in Redis)', 'OTP verified', 'Access JWT + refresh token', 'Refresh rotates token in Redis'],
};

export const OTHER_PROJECTS: Project[] = [
  {
    id: 'trading', name: 'High-Performance Trading Engine', kind: 'C++ · Systems', status: 'built', statusNote: 'Public repo',
    tagline: 'Low-latency order-book simulator',
    stack: ['C++17', 'Multithreading', 'STL'],
    points: ['Real-time order-book matching with market depth', 'Live PnL tracking'],
    repo: GH + '-High-Performance-Trading-Engine',
  },
  {
    id: 'profiler', name: 'IntelliProfiler', kind: 'C++ · Tooling', status: 'built', statusNote: 'Public repo',
    tagline: 'Dynamic profiler for C++ programs',
    stack: ['C++', 'Instrumentation'],
    points: ['Counts calls and measures total / per-call time for each function', 'Tracks memory use and flags unfreed heap allocations'],
    repo: GH + 'IntelliProfiler',
  },
  {
    id: 'chat', name: 'Chat Room Server', kind: 'C++ · Low-level design', status: 'built', statusNote: 'Complete',
    tagline: 'Multi-room chat server, session-per-client',
    stack: ['C++', 'STL', 'Concurrency', 'OOD'],
    points: ['Each session owns an outbound queue, so one slow client never blocks a broadcast', 'Server, Room and Session abstractions with clear ownership'],
  },
  {
    id: 'algovault', name: 'AlgoVault', kind: 'C++ · DSA', status: 'built', statusNote: 'Public repo',
    tagline: 'Core data structures and sorting algorithms',
    stack: ['C++'],
    points: ['Linked list, stack, queue', 'Bubble, insertion, selection, merge and quick sort'],
    repo: GH + 'AlgoVault',
  },
];
