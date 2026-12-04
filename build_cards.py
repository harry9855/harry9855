"""Static profile cards for github.com/harry9855 (anime-cyberpunk research lab).

  python build_cards.py "<anime-art dir>"      -> writes assets/*.svg and assets/m_*.svg
Portrait is read from assets/me.jpg. Telemetry is built separately by build_stats.py.
Edit the DATA block to change text; every claim here comes from the resume or the repos.
"""
import os, sys, re
from PIL import Image
from design import *

ART = sys.argv[1] if len(sys.argv) > 1 else 'D:/Hardik Coding/anime-assets'
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, 'assets')
FILES = [f for f in sorted(os.listdir(ART)) if f.lower().endswith(('.jpg', '.jpeg', '.png'))]
def art(i): return Image.open(os.path.join(ART, FILES[i])).convert('RGB')
ME = Image.open(os.path.join(OUT, 'me.jpg')).convert('RGB')

# =============================================================== DATA
NAME = ('HARDIK', 'JAIN')
ROLE = 'AI/ML Engineer · Generative & Agentic AI'
INTRO = ('Fresher building ML models, LLM apps and agentic workflows in Python, '
         'with SQL, Java and C++ for the engineering underneath.')
EDU = 'B.Tech ECE · Guru Nanak Dev University · 2022–2026 · CGPA 8.26'
FOCUS = [('Generative AI', CY), ('Agentic AI', VI2), ('Machine Learning', OR2)]

ARSENAL = [  # (panel, kanji, colour, [(item, U|L|P)])  U = used in a project, L = learning, P = next
    ('Machine Learning', '学習', VI2, [('scikit-learn', 'U'), ('XGBoost', 'U'), ('LightGBM', 'U'), ('Regression', 'U'), ('Classification', 'U'), ('Feature engineering', 'U'), ('Cross-validation', 'U')]),
    ('Data & Analytics', '分析', OR, [('Python', 'U'), ('SQL', 'U'), ('Pandas', 'U'), ('NumPy', 'U'), ('Matplotlib', 'U'), ('Seaborn', 'U'), ('Jupyter', 'U'), ('EDA', 'U'), ('PySpark', 'P')]),
    ('GenAI & LLMs', '生成', CY, [('Local LLMs (Ollama)', 'U'), ('Prompt engineering', 'U'), ('LangChain', 'L'), ('Hugging Face', 'L'), ('OpenAI / Claude APIs', 'L'), ('LlamaIndex', 'P')]),
    ('Deep Learning', '深層', RED2, [('PyTorch', 'L'), ('Transformers', 'L'), ('CNNs', 'L'), ('LoRA / PEFT', 'P'), ('YOLO', 'P')]),
    ('Agentic AI', '代理', VI, [('Tool calling', 'L'), ('LangGraph', 'L'), ('MCP servers', 'P'), ('Multi-agent', 'P'), ('CrewAI', 'P'), ('Agent evals', 'P')]),
    ('RAG & Vectors', '検索', CY2, [('Embeddings', 'L'), ('FAISS', 'L'), ('ChromaDB', 'P'), ('pgvector', 'P'), ('Hybrid search', 'P'), ('RAGAS', 'P')]),
    ('Backend & Engineering', '工学', RED, [('Java', 'U'), ('Spring Boot', 'U'), ('C++', 'U'), ('REST APIs', 'U'), ('PostgreSQL', 'U'), ('Redis', 'U'), ('Git', 'U'), ('Linux', 'U')]),
    ('MLOps & Deploy', '運用', OK, [('Docker', 'U'), ('FastAPI', 'L'), ('GitHub Actions', 'L'), ('Streamlit', 'P'), ('MLflow', 'P'), ('DVC', 'P'), ('AWS', 'P')]),
    ('CS & Math Core', '基礎', OR2, [('DSA', 'U'), ('OOP', 'U'), ('DBMS', 'U'), ('Statistics', 'U'), ('Probability', 'U'), ('Linear algebra', 'L'), ('OS & Networks', 'L')]),
]

ROADMAP = [  # planned projects -- shown as PLANNED until built; update status as you ship them
    ('ARGUS Agents', 'Multi-agent market-research assistant on top of ARGUS: planner, data, news and report agents.',
     ['LangGraph', 'Tool calling', 'RAG', 'FastAPI'], 'Agentic orchestration', VI2),
    ('DocMind RAG', 'Production RAG over PDFs: hybrid search, re-ranking, citations and RAGAS evaluation.',
     ['LlamaIndex', 'pgvector', 'Re-ranker', 'RAGAS'], 'Retrieval quality, measured', CY),
    ('LoRA Fine-tune Lab', 'Fine-tune a small open LLM with QLoRA on a domain dataset; benchmark vs. the base model.',
     ['PyTorch', 'Hugging Face', 'PEFT', 'W&B'], 'Training & evaluation', OR2),
    ('MCP Toolkit', 'MCP servers that give AI agents safe access to SQL databases, files and APIs.',
     ['MCP', 'Python', 'PostgreSQL', 'Docker'], 'Agent tooling', VI),
    ('Challan Vision', 'Detect traffic violations from road video with YOLO; feeds the Challan Refund backend.',
     ['YOLO', 'OpenCV', 'PyTorch', 'Spring Boot'], 'Computer vision in a real system', RED),
    ('MLOps Pipeline', 'End-to-end ML service: tracked experiments, versioned data, CI/CD, drift monitoring.',
     ['MLflow', 'DVC', 'FastAPI', 'GitHub Actions'], 'Shipping models to production', OK),
]

ARGUS_SUB = 'Stock-market analytics & forecasting for Indian equities'
ARGUS_PROBLEM = ('Retail investors get raw prices, not signals. ARGUS turns market data '
                 'into features, forecasts and plain-language summaries.')
ARGUS_POINTS = [
    'Ingested 1,000+ market records into PostgreSQL',
    'Engineered 15+ technical-indicator features through EDA',
    'Trained scikit-learn regression & classification models',
    'Validated every model with cross-validation vs. a baseline',
    'Plain-language summaries with local LLMs (Ollama)',
    'Served results through 20+ SQL-backed REST endpoints',
]
ARGUS_FLOW = [('MARKET DATA', 'price history', CY), ('POSTGRESQL', '1,000+ rows', CY2), ('FEATURES', '15+ indicators', VI2),
              ('MODELS', 'sklearn · CV', VI), ('LLM LAYER', 'Ollama', OR2), ('REST API', '20+ endpoints', OR)]
ARGUS_METRICS = [('64%', 'directional accuracy', VI2), ('−18%', 'MAE vs. baseline', CY),
                 ('15+', 'features built', OR2), ('20+', 'REST endpoints', OK)]
ARGUS_STACK = ['Python', 'Pandas', 'NumPy', 'scikit-learn', 'PostgreSQL', 'Ollama']

CHALLAN = dict(title='Challan Refund', sub='Traffic-fine payment & refund platform',
               stack=['Java 21', 'Spring Boot 3', 'Spring Modulith', 'PostgreSQL', 'Redis', 'Flyway'],
               points=['7 domain modules in a modular monolith',
                       'Event-driven flows; ArchUnit-guarded boundaries',
                       'JWT auth with Redis-backed token rotation',
                       'Flyway migrations, Testcontainers integration tests'],
               status='IN DEVELOPMENT · PRIVATE REPO')
CPP = [('Trading Engine', 'C++17 FIFO order book, multithreaded matching and PnL tracking.', 'PUBLIC REPO'),
       ('IntelliProfiler', 'Function timing and memory-leak detection for C++ programs.', 'PUBLIC REPO'),
       ('Chat Room Server', 'Multi-client chat server; low-level design in C++.', 'COMPLETE')]

METHOD = [('01', 'MATH FIRST', 'Understand the maths behind a model before the API.', VI2),
          ('02', 'FROM SCRATCH', 'Re-implement the core idea in NumPy once.', CY),
          ('03', 'APPLY', 'Use it on real data, end to end, in a project.', OR2),
          ('04', 'MEASURE', 'Cross-validate, beat a baseline, report honestly.', OK)]
KNOW = [('IN USE', OK, ['scikit-learn pipelines', 'SQL analytics', 'Local LLMs (Ollama)', 'Spring Boot APIs']),
        ('LEARNING', VI2, ['PyTorch & Transformers', 'LangChain & LangGraph', 'RAG & embeddings']),
        ('NEXT', T3, ['MCP & multi-agent', 'LoRA fine-tuning', 'MLflow & deployment'])]
TIMELINE = [('2022', 'B.Tech at GNDU'), ('2023', 'Python & ML basics'), ('2025', 'C++ systems projects'),
            ('2026', 'Graduated · ARGUS'), ('NEXT', 'GenAI & agent builds')]
ACHIEVE = [('300+', 'DSA problems', 'LeetCode & GeeksforGeeks', OR2),
           ('2nd', 'Apeejay SPARK 2024', 'out of 100+ teams', VI2),
           ('100+', 'students taught', 'C++ bootcamp I ran', CY),
           ('500+', 'participants', 'GNDU Sports Meet scheduler', OK)]
EMAIL = 'hardikjain9855@gmail.com'

# =============================================================== helpers
def img(href, x, y, w, h, op=1):
    return f'<image href="{href}" x="{x}" y="{y}" width="{w}" height="{h}" preserveAspectRatio="xMidYMid slice" opacity="{op}"/>'

def fade(id_, x2=1, y2=0, a=1, b=0):
    return (f'<linearGradient id="{id_}" x1="0" y1="0" x2="{x2}" y2="{y2}">'
            f'<stop offset="0" stop-color="#fff" stop-opacity="{a}"/><stop offset="1" stop-color="#fff" stop-opacity="{b}"/></linearGradient>'
            f'<mask id="m_{id_}" maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill="url(#{id_})"/></mask>')

def masked(id_, href, x, y, w, h, op):
    return f'<g mask="url(#m_{id_})">{img(href, x, y, w, h, op)}</g>'

def kicker(x, y, t, c, size=15):
    return f'<rect x="{x}" y="{y-size+2}" width="4" height="{size-2}" fill="{c}"/>' + text(x + 14, y, t, size, c, 700, 'm', ls=2.5)

def outline(x, y, t, size, c, anchor='start'):
    return text(x, y, t, size, 'none', 900, anchor=anchor, extra=f'stroke="{c}" stroke-width="1.5"')

def save(name, svg):
    if name.startswith('m_'):
        svg = re.sub(r'font-size="(\d+(?:\.\d+)?)"', lambda mm: f'font-size="{max(float(mm.group(1)), 20):g}"', svg)
    open(os.path.join(OUT, name), 'w', encoding='utf8').write(svg)

# =============================================================== HERO
def hero(m=False):
    W, H = (600, 1000) if m else (1200, 600)
    pw, ph = (330, 351) if m else (360, 383)
    px, py = ((W - pw) // 2, 96) if m else (788, 112)
    portrait = datauri(ME, pw, ph, .5, .2, 3, 92, True)
    ccx, ccy = px + pw / 2, py + ph / 2
    defs = (fade('hf', 1, 0, 0, 1) + fade('hv', 0, 1, 1, 0) +
            f'<clipPath id="pc"><rect x="{px}" y="{py}" width="{pw}" height="{ph}" rx="18"/></clipPath>'
            f'<linearGradient id="scrimH" x1="0" x2="1"><stop offset="0" stop-color="{BG0}" stop-opacity=".92"/><stop offset=".5" stop-color="{BG0}" stop-opacity=".55"/><stop offset=".75" stop-color="{BG0}" stop-opacity="0"/></linearGradient>'
            f'<linearGradient id="scrimV" x1="0" x2="0" y1="0" y2="1"><stop offset=".35" stop-color="{BG0}" stop-opacity="0"/><stop offset=".55" stop-color="{BG0}" stop-opacity=".85"/></linearGradient>'
            f'<linearGradient id="nameG" x1="0" x2="1"><stop offset="0" stop-color="{OR}"/><stop offset=".45" stop-color="{OR2}"/>'
            f'<stop offset=".5" stop-color="#FFF1D6"><animate attributeName="offset" values="-.2;1.2;1.2" dur="4s" repeatCount="indefinite"/></stop>'
            f'<stop offset=".55" stop-color="{OR2}"/><stop offset="1" stop-color="{OR}"/></linearGradient>'
            f'<linearGradient id="scanG" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="{CY}" stop-opacity="0"/><stop offset=".85" stop-color="{CY}" stop-opacity=".35"/><stop offset="1" stop-color="{CY2}" stop-opacity=".9"/></linearGradient>')
    b = ''
    if m:
        b += masked('hv', datauri(grade(art(9), RAMP_VIOLET), W, 560, .5, .25, 1.2, 70), 0, 0, W, 560, .6)
    else:
        aw = 760
        b += masked('hf', datauri(grade(art(9), RAMP_VIOLET), aw, H, .5, .25, 1.2, 70), W - aw, 0, aw, H, .62)
    if m:
        b += f'<rect x="0" y="0" width="{W}" height="{H}" fill="url(#scrimV)"/>'
    else:
        b += f'<rect x="0" y="0" width="{W}" height="{H}" fill="url(#scrimH)"/>'
    R = pw * .78
    b += (f'<circle cx="{ccx}" cy="{ccy}" r="{R:.0f}" fill="none" stroke="{VI2}" stroke-opacity=".5" stroke-width="1.2" stroke-dasharray="3 9" class="spin"/>'
          f'<circle cx="{ccx}" cy="{ccy}" r="{R-24:.0f}" fill="none" stroke="{OR}" stroke-opacity=".55" stroke-width="2" stroke-dasharray="60 30 8 30" class="spinr"/>')
    b += f'<rect x="{px-6}" y="{py-6}" width="{pw+12}" height="{ph+12}" rx="22" fill="{BG0}" stroke="{LINE2}"/>'
    b += (f'<g clip-path="url(#pc)">{img(portrait, px, py, pw, ph)}'
          f'<rect x="{px}" y="{py-40}" width="{pw}" height="40" fill="url(#scanG)"><animateTransform attributeName="transform" type="translate" values="0 0;0 {ph+40}" dur="4.5s" repeatCount="indefinite"/></rect></g>')
    b += brackets(px - 16, py - 16, pw + 32, ph + 32, OR, 22, 2.5)
    lt = 15 if m else 13
    b += (text(px - 14, py - 30, 'SUBJECT · HJ-2026', lt, OR2, 700, 'm', ls=2)
          + text(px + pw + 14, py - 30, '人工知能', lt + 2, T3, 400, 'j', 'end', 4))
    sy = py + ph + 46
    st = 'OPEN TO AI/ML ROLES · INTERNSHIPS' if m else 'OPEN TO INTERNSHIPS & ENTRY-LEVEL ROLES'
    if m: lt = 20
    sx = px + pw / 2 - (tw(st, lt, .6) + 22) / 2
    b += (f'<circle cx="{sx+6}" cy="{sy-5}" r="6" fill="{OK}" class="pulse"/>'
          + text(sx + 22, sy, st, lt, OK, 700, 'm', ls=.5))
    if m:
        y0 = sy + 70; x0 = 36
        b += kicker(x0, y0, '// PROFILE.INIT', OR, 18)
        b += text(x0, y0 + 78, NAME[0], 70, T1, 900, ls=2) + text(x0 + 322, y0 + 78, NAME[1], 70, 'url(#nameG)', 900, ls=2)
        b += f'<clipPath id="typeC"><rect x="{x0}" y="{y0+122-30}" height="42" width="700"><animate attributeName="width" values="0;700;700" keyTimes="0;.35;1" dur="7s" repeatCount="indefinite"/></rect></clipPath>' + '<g clip-path="url(#typeC)">' + text(x0, y0 + 122, ROLE, 22, VI2, 700) + '</g>'
        b += f'<rect x="{x0 + tw(ROLE, 22, .53) + 6:.0f}" y="{y0+102}" width="3" height="24" fill="{OR}" class="caret"/>'
        pr, n = para(x0, y0 + 168, INTRO, 21, W - 72, T2)
        b += pr; yy = y0 + 168 + n * 30 + 10
        b += text(x0, yy, 'B.Tech ECE · GNDU · 2022–2026', 18, T3, 400, 'm')
        b += text(x0, yy + 28, 'CGPA 8.26 · Fresher · India', 18, T3, 400, 'm')
        H = yy + 72
    else:
        x0, y0 = 56, 92
        b += kicker(x0, y0, '// PROFILE.INIT', OR)
        b += text(x0 + 300, y0, 'ハーディク・ジェイン', 15, T3, 400, 'j', ls=6)
        b += text(x0 - 4, y0 + 100, NAME[0], 96, T1, 900, ls=3) + text(x0 + 428, y0 + 100, NAME[1], 96, 'url(#nameG)', 900, ls=3)
        b += f'<rect x="{x0}" y="{y0+126}" width="140" height="3" fill="url(#acc)"/>'
        b += f'<clipPath id="typeC"><rect x="{x0}" y="{y0+172-36}" height="48" width="700"><animate attributeName="width" values="0;700;700" keyTimes="0;.35;1" dur="7s" repeatCount="indefinite"/></rect></clipPath>' + '<g clip-path="url(#typeC)">' + text(x0, y0 + 172, ROLE, 28, VI2, 700) + '</g>'
        b += f'<rect x="{x0 + tw(ROLE, 28, .53) + 8:.0f}" y="{y0+148}" width="3" height="30" fill="{OR}" class="caret"/>'
        pr, n = para(x0, y0 + 216, INTRO, 20, 640, T2)
        b += pr
        b += text(x0, y0 + 216 + n * 29 + 14, EDU, 15, T3, 400, 'm')
        cx = x0
        for lab, c in FOCUS:
            w = tw(lab, 16, .58) + 36
            b += (f'<rect x="{cx}" y="{y0+336}" width="{w:.0f}" height="38" rx="19" fill="{c}" fill-opacity=".12" stroke="{c}" stroke-opacity=".75"/>'
                  + text(cx + w / 2, y0 + 361, lab, 16, T1, 600, anchor='middle'))
            cx += w + 12
        b += text(x0, H - 44, 'FRESHER · 2026 GRADUATE · INDIA', 13, T3, 700, 'm', ls=3)
    return frame(W, H, b, OR, VI, defs, 'SYS.ONLINE')

# =============================================================== DIVIDERS
DIVS = [('01', '武器庫', 'TECH ARSENAL', 'What I use, what I am learning, what comes next', OR),
        ('02', '主作', 'FEATURED BUILD', 'ARGUS: the project I would walk you through first', VI2),
        ('03', '工房', 'ENGINEERING WORK', 'Backend systems and C++ projects', RED),
        ('04', '計画', 'BUILD ROADMAP', 'Major GenAI & agentic projects I am building next', VI),
        ('05', '観測', 'TELEMETRY', 'Live GitHub data, refreshed every day', CY),
        ('06', '研究室', 'RESEARCH LAB', 'How I learn, and the path ahead', VI2),
        ('07', '戦績', 'TRACK RECORD', 'Verified achievements', OR2),
        ('08', '通信', 'OPEN CHANNEL', 'Get in touch', OK)]

def divider(i, m=False):
    num, jp, title, sub, c = DIVS[i]
    W, H = (600, 150) if m else (1200, 120)
    b = f'<rect x="1" y="1" width="{W-2}" height="{H-2}" rx="16" fill="{BG0}" stroke="{LINE}"/>'
    if m:
        b += outline(24, 96, num, 80, c)
        b += text(144, 64, title, 30, T1, 800, ls=2) + text(W - 24, 64, jp, 20, c, 700, 'j', 'end', 4)
        b += text(144, 100, sub if len(sub) < 34 else sub.split(':')[0].split(',')[0], 18, T3)
        b += f'<rect x="24" y="{H-12}" width="{W-48}" height="2" fill="url(#acc)"/>'
    else:
        b += outline(40, 96, num, 92, c)
        b += f'<rect x="172" y="36" width="3" height="58" fill="{c}"/>'
        b += text(194, 64, title, 32, T1, 800, ls=4) + text(194, 92, sub, 17, T3)
        jw = tw(jp, 30, 1.3)
        b += text(W - 40, 76, jp, 30, c, 700, 'j', 'end', 10)
        lx1 = 194 + tw(title, 32, .72) + 30; lx2 = W - 60 - jw
        b += f'<line x1="{lx1:.0f}" x2="{lx2:.0f}" y1="54" y2="54" stroke="{c}" stroke-opacity=".6" stroke-width="1.5" class="flow"/>'
        b += f'<rect x="{lx2-4:.0f}" y="50" width="8" height="8" fill="{c}" transform="rotate(45 {lx2:.0f} 54)"/>'
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">{CSS}
<defs><linearGradient id="acc" x1="0" x2="1"><stop offset="0" stop-color="{c}" stop-opacity=".1"/><stop offset="1" stop-color="{c}"/></linearGradient></defs>
<g class="in">{b}</g></svg>'''

# =============================================================== ARSENAL
def arsenal(m=False):
    W = 600 if m else 1200
    cols = 1 if m else 3
    gx = 24 if m else 40
    pw = (W - 2 * gx - (cols - 1) * 20) / cols
    fs = 20 if m else 16; chh = 42 if m else 34
    b = kicker(gx + 4, 60, 'SYSTEM // CONTROL PANEL', OR, 18 if m else 15)
    b += text(gx + 4, 102, 'Tooling by status, not by percentage', 25 if m else 28, T1, 800)
    if m:
        b += legend(gx + 4, 126, 20); top = 190
    else:
        b += legend(W - 40 - 368, 78); top = 136
    blocks = []
    for name, jp, c, items in ARSENAL:
        svg, h = chips(0, 0, items, c, pw - 50, fs, chh, 9)
        blocks.append((name, jp, c, svg, h + 96))
    out = ''
    if m:
        y = top
        for i, (name, jp, c, svg, h) in enumerate(blocks):
            out += (f'<g class="in" {d(i)}>' + panel(gx, y, pw, h, c) + text(gx + 26, y + 44, name.upper(), 20, c, 800, 'm', ls=2)
                    + text(gx + pw - 22, y + 44, jp, 20, T3, 400, 'j', 'end', 4) + f'<g transform="translate({gx+26},{y+68})">{svg}</g></g>')
            y += h + 16
        H = y + 24
    else:
        y = top
        for r, row in enumerate([blocks[i:i+3] for i in range(0, len(blocks), 3)]):
            h = max(bl[4] for bl in row)
            for k, (name, jp, c, svg, _) in enumerate(row):
                x = gx + k * (pw + 20)
                out += (f'<g class="in" {d(r*3+k)}>' + panel(x, y, pw, h, c) + text(x + 26, y + 42, name.upper(), 16, c, 800, 'm', ls=2)
                        + text(x + pw - 22, y + 42, jp, 18, T3, 400, 'j', 'end', 4)
                        + f'<line x1="{x+26}" x2="{x+pw-22}" y1="{y+58}" y2="{y+58}" stroke="{LINE2}" stroke-dasharray="2 4"/>'
                        + f'<g transform="translate({x+26},{y+74})">{svg}</g></g>')
            y += h + 20
        H = y + 30
    aw = 460 if not m else 600
    defs = fade('af', 0, 1, 1, 0)
    bg = masked('af', datauri(grade(art(30), RAMP_VIOLET), aw, 240, .5, .45, 1.2, 65), W - aw, 0, aw, 240, .3)
    return frame(W, H, bg + b + out, OR, VI, defs, 'PANEL.v3')

# =============================================================== ARGUS
def flow(x, y, w, nodes, m=False):
    n = len(nodes); out = ''
    if m:
        nw, nh, gxs, gys = (w - 30) / 2, 92, 30, 36
        pos = []
        for i in range(n):
            r, c = divmod(i, 2)
            if r % 2: c = 1 - c
            pos.append((x + c * (nw + gxs), y + r * (nh + gys)))
    else:
        nw, nh = (w - (n - 1) * 24) / n, 96
        pos = [(x + i * (nw + 24), y) for i in range(n)]
    for i in range(n - 1):
        (ax, ay), (bx, by) = pos[i], pos[i + 1]
        if ay == by:
            x1, x2 = (ax + nw, bx) if bx > ax else (ax, bx + nw)
            out += f'<line x1="{x1:.0f}" x2="{x2:.0f}" y1="{ay+nh/2}" y2="{by+nh/2}" stroke="{nodes[i][2]}" stroke-width="2.2" class="flow"/>'
        else:
            out += f'<line x1="{ax+nw/2:.0f}" x2="{bx+nw/2:.0f}" y1="{ay+nh}" y2="{by}" stroke="{nodes[i][2]}" stroke-width="2.2" class="flow"/>'
    ls, ss = (18, 16) if m else (14, 13)
    for i, ((lab, sub, c), (px, py)) in enumerate(zip(nodes, pos)):
        out += (f'<g class="in" {d(i,.1)}><rect x="{px:.0f}" y="{py}" width="{nw:.0f}" height="{nh}" rx="12" fill="{BG0}" stroke="{c}" stroke-opacity=".85" stroke-width="1.4"/>'
                f'<rect x="{px:.0f}" y="{py}" width="{nw:.0f}" height="4" rx="2" fill="{c}"/>'
                + text(px + 14, py + 28, f'{i+1:02d}', ss, c, 700, 'm')
                + text(px + nw / 2, py + 58, lab, ls, T1, 800, 'm', 'middle', 1)
                + text(px + nw / 2, py + 80, sub, ss, T3, 400, 'm', 'middle') + '</g>')
    return out, pos[-1][1] + nh - y


def eval_panel(x, y, w, fs=14, big=False):
    """Model comparison built only from documented results. References:
    50% = coin-flip direction guess; MAE indexed so the naive baseline = 100."""
    rows = [('DIRECTIONAL ACCURACY', [('coin-flip reference', 50, '#5A5040', '50%'), ('ARGUS model', 64, VI2, '64%')], 100),
            ('MAE · baseline = 100 (lower is better)', [('naive baseline', 100, '#5A5040', '100'), ('ARGUS model', 82, CY, '82')], 100)]
    lw = 190 if not big else 0
    bh = 22 if not big else 26
    out = text(x + 24, y + 36, 'EVALUATION · vs. REFERENCE', fs, VI2, 700, 'm', ls=2)
    yy = y + 70
    bx = x + 24 + lw; bw = w - 48 - lw - 50
    for title, bars_, mx in rows:
        out += text(x + 24, yy, title, fs - 1, T3, 700, 'm', ls=1)
        yy += 14 if not big else 16
        if big: yy += 4
        for g in (25, 50, 75, 100):
            gx = bx + bw * g / mx
            out += f'<line x1="{gx:.0f}" x2="{gx:.0f}" y1="{yy-4}" y2="{yy+2*(bh+10)-6}" stroke="{LINE2}" stroke-dasharray="2 4"/>'
        for lab, v, c, vl in bars_:
            if big:
                out += text(x + 24, yy + 14, lab, fs, T2); yy += 24
            else:
                out += text(x + 24, yy + bh - 6, lab, fs, T2)
            out += (f'<rect x="{bx}" y="{yy}" width="{bw*v/mx:.0f}" height="{bh}" rx="5" fill="{c}" fill-opacity=".85"/>'
                    + text(bx + bw * v / mx + 10, yy + bh - 5, vl, fs + 1, T1, 800, 'm'))
            yy += bh + 10 + (14 if big else 0)
        yy += 26 if not big else 16
    h = yy - y - (6 if not big else -6)
    return panel(x, y, w, h, VI) + out, h

def argus(m=False):
    W = 600 if m else 1200
    a = grade(art(3), RAMP_CYAN)
    defs = (fade('gf', 1, 0, 1, 0) + fade('gv', 0, 1, 1, 0) +
            f'<linearGradient id="tG" x1="0" x2="1"><stop offset="0" stop-color="{VI2}"/><stop offset="1" stop-color="{CY}"/></linearGradient>')
    b = ''
    if m:
        b += masked('gv', datauri(a, W, 440, .5, .3, 1.2, 70), 0, 0, W, 440, .7)
        x0, y = 32, 300
        b += kicker(x0, 60, 'FEATURED · CASE STUDY 01', VI2, 18)
        b += text(x0 - 2, y, 'ARGUS', 84, 'url(#tG)', 900, ls=8)
        y += 46; pr, n = para(x0, y, ARGUS_SUB, 22, W - 64, T1, weight=600); b += pr; y += n * 32 + 22
        b += text(x0, y, 'PROBLEM', 16, OR2, 700, 'm', ls=2); y += 34
        pr, n = para(x0, y, ARGUS_PROBLEM, 20, W - 64, T2); b += pr; y += n * 29 + 24
        b += text(x0, y, 'WHAT I BUILT', 16, OR2, 700, 'm', ls=2); y += 34
        for p_ in ARGUS_POINTS:
            b += text(x0, y, '▸', 18, CY)
            pr, n = para(x0 + 26, y, p_, 19, W - 90, T2); b += pr; y += n * 28 + 12
        y += 18; b += text(x0, y, 'ARCHITECTURE', 16, OR2, 700, 'm', ls=2); y += 22
        fl, fh = flow(x0, y, W - 64, ARGUS_FLOW, True); b += fl; y += fh + 34
        ev, eh = eval_panel(24, y, W - 48, 19, True); b += ev; y += eh + 16
        tw_ = (W - 64 - 16) / 2
        for i, (v, l, c) in enumerate(ARGUS_METRICS[2:]):
            x = x0 + (i % 2) * (tw_ + 16)
            b += f'<g class="in" {d(i)}>' + panel(x, y, tw_, 124, c) + text(x + 24, y + 66, v, 50, c, 900) + text(x + 24, y + 104, l, 20, T2) + '</g>'
        y += 124 + 26
        sc, sh = chips(x0, y, [(s_, 'U') for s_ in ARGUS_STACK], CY, W - 64, 20, 42); b += sc; y += sh + 30
        b += text(x0, y, 'Results from my held-out evaluation.', 19, T3); H = y + 44
    else:
        AW = 470
        b += masked('gf', datauri(a, AW, 800, .5, .25, 1.2, 70), 0, 0, AW, 800, .85)
        b += text(56, 760, 'アーガス', 22, CY, 700, 'j', ls=14)
        x0 = 360
        b += kicker(x0, 62, 'FEATURED · CASE STUDY 01', VI2)
        b += text(W - 44, 62, 'AI/ML · FORECASTING · LLM', 13, T3, 700, 'm', 'end', 2)
        b += text(x0 - 4, 148, 'ARGUS', 92, 'url(#tG)', 900, ls=10)
        b += text(x0 + 370, 112, 'Stock-market analytics & forecasting', 20, T1, 600)
        b += text(x0 + 370, 140, 'for Indian equities', 20, T1, 600)
        y = 204
        b += text(x0, y, 'PROBLEM', 14, OR2, 700, 'm', ls=2)
        pr, n = para(x0, y + 30, ARGUS_PROBLEM, 18, 330, T2); b += pr
        cx = x0 + 370
        b += text(cx, y, 'WHAT I BUILT', 14, OR2, 700, 'm', ls=2)
        yy = y + 30
        for p_ in ARGUS_POINTS:
            b += text(cx, yy, '▸', 16, CY) + text(cx + 22, yy, p_, 16, T2); yy += 27
        y = 400
        b += text(x0, y, 'ARCHITECTURE · DATA → MODEL → INSIGHT', 14, OR2, 700, 'm', ls=2)
        fl, fh = flow(x0, y + 22, W - x0 - 44, ARGUS_FLOW); b += fl
        y = 548
        ew = (W - x0 - 44) * .64
        ev, eh = eval_panel(x0, y, ew, 14); b += ev
        tw_ = (W - x0 - 44 - ew - 16 - 16) / 2
        for i, (v, l, c) in enumerate(ARGUS_METRICS[2:]):
            x = x0 + ew + 16 + i * (tw_ + 16)
            b += f'<g class="in" {d(i)}>' + panel(x, y, tw_, eh, c) + text(x + 22, y + eh / 2 + 6, v, 44, c, 900) + text(x + 22, y + eh / 2 + 40, l, 15, T2) + '</g>'
        y = y + eh + 30
        sc, sh = chips(x0, y, [(s_, 'U') for s_ in ARGUS_STACK], CY, W - x0 - 44, 15, 32); b += sc
        b += text(x0, y + 66, 'Results from my own held-out evaluation; references are a coin-flip guess and a naive baseline.', 14, T3)
        H = y + 100
    return frame(W, H, b, VI, CY, defs, 'CASE.01')

# =============================================================== PROJECTS
MODS = ['auth', 'challan', 'payment', 'refund', 'notify', 'user', 'admin']

def modmap(x, y, cols, bw, fs):
    out = ''
    for i, mo in enumerate(MODS):
        bx = x + (i % cols) * (bw + 10); by = y + (i // cols) * 46
        out += (f'<rect x="{bx}" y="{by}" width="{bw}" height="36" rx="8" fill="{BG0}" stroke="{RED if i%2==0 else OR}" stroke-opacity=".75"/>'
                + text(bx + bw / 2, by + 24, mo, fs, T1, 600, 'm', 'middle'))
    return out

def projects(m=False):
    W = 600 if m else 1200
    z = grade(art(17), RAMP_RED)
    defs = fade('zf', 0, 1, 1, 0) + fade('zh', 1, 0, 0, 1)
    b = ''
    if m:
        x0 = 24; cw = W - 48; y = 24
        b += masked('zf', datauri(z, cw, 300, .5, .25, 1.2, 72), x0, y, cw, 300, .8)
        b += f'<rect x="{x0}" y="{y}" width="{cw}" height="5" rx="2" fill="url(#acc)"/>'
        y = 250; b += kicker(x0 + 12, y, 'BACKEND · SECONDARY BUILD', RED, 17)
        b += text(x0 + 10, y + 58, CHALLAN['title'], 46, T1, 900); y += 96
        b += text(x0 + 12, y, CHALLAN['sub'], 20, T2); y += 40
        b += text(x0 + 12, y, '7 DOMAIN MODULES', 15, OR2, 700, 'm', ls=2); y += 18
        b += modmap(x0 + 12, y, 4, 120, 16); y += 2 * 46 + 30
        for p_ in CHALLAN['points']:
            b += text(x0 + 12, y, '▸', 18, OR)
            pr, n = para(x0 + 38, y, p_, 19, cw - 60, T2); b += pr; y += n * 28 + 10
        y += 10; sc, sh = chips(x0 + 12, y, [(s_, 'U') for s_ in CHALLAN['stack']], RED, cw - 24, 20, 42); b += sc; y += sh + 30
        b += f'<circle cx="{x0+18}" cy="{y-6}" r="6" fill="{OR}" class="pulse"/>' + text(x0 + 34, y, CHALLAN['status'], 16, OR2, 700, 'm', ls=1.5); y += 44
        for i, (t, s_, st) in enumerate(CPP):
            b += (f'<g class="in" {d(i)}>' + panel(x0, y, cw, 156, OR) + text(x0 + 26, y + 42, 'C++ · ' + st, 15, OR2, 700, 'm', ls=2)
                  + text(x0 + 26, y + 84, t, 28, T1, 800))
            pr, n = para(x0 + 26, y + 120, s_, 18, cw - 60, T3); b += pr + '</g>'; y += 172
        H = y + 16
    else:
        x0, y0, cw, chh = 40, 40, 700, 580
        b += f'<rect x="{x0}" y="{y0}" width="{cw}" height="{chh}" rx="18" fill="{RED}" fill-opacity=".04" stroke="{LINE2}"/>'
        b += masked('zh', datauri(z, 380, chh, .5, .2, 1.2, 72), x0 + cw - 380, y0, 380, chh, .7)
        b += f'<rect x="{x0}" y="{y0}" width="{cw}" height="5" rx="2" fill="url(#acc)"/>'
        x = x0 + 34; y = y0 + 58
        b += kicker(x, y, 'BACKEND · SECONDARY BUILD', RED)
        b += text(x - 2, y + 62, CHALLAN['title'], 52, T1, 900)
        b += text(x, y + 100, CHALLAN['sub'], 19, T2)
        b += text(x, y + 144, '7 DOMAIN MODULES · EVENT-DRIVEN', 13, OR2, 700, 'm', ls=2)
        b += modmap(x, y + 160, 4, 96, 14)
        y += 160 + 2 * 46 + 34
        for p_ in CHALLAN['points']:
            b += text(x, y, '▸', 16, OR) + text(x + 22, y, p_, 17, T2); y += 30
        y += 12; sc, sh = chips(x, y, [(s_, 'U') for s_ in CHALLAN['stack']], RED, 620, 15, 32); b += sc
        b += f'<circle cx="{x+6}" cy="{y0+chh-35}" r="6" fill="{OR}" class="pulse"/>' + text(x + 22, y0 + chh - 30, CHALLAN['status'], 14, OR2, 700, 'm', ls=1.5) if sh < 40 else ''
        b += text(x0 + cw - 30, y0 + 58, CHALLAN['status'], 13, OR2, 700, 'm', 'end', 1.5) if sh >= 40 else ''
        rx = x0 + cw + 24; rw = W - rx - 40; rh = (chh - 2 * 20) / 3
        for i, (t, s_, st) in enumerate(CPP):
            yy = y0 + i * (rh + 20)
            b += (f'<g class="in" {d(i)}>' + panel(rx, yy, rw, rh, OR) + text(rx + 26, yy + 40, 'C++ · ' + st, 13, OR2, 700, 'm', ls=2)
                  + text(rx + 26, yy + 82, t, 28, T1, 800))
            pr, n = para(rx + 26, yy + 118, s_, 16, rw - 56, T3); b += pr + '</g>'
        H = y0 + chh + 40
    return frame(W, H, b, RED, OR, defs, 'WORKSHOP')


# =============================================================== ROADMAP (planned)
def roadmap(m=False):
    W = 600 if m else 1200
    defs = fade('rf', 0, 1, 1, 0)
    b = masked('rf', datauri(grade(art(34), RAMP_VIOLET), W if m else 520, 260, .5, .35, 1.2, 65), 0 if m else W - 520, 0, W if m else 520, 260, .3)
    gx = 24 if m else 40
    b += kicker(gx + 4, 60, 'ROADMAP // 計画', VI2, 18 if m else 15)
    b += text(gx + 4, 104, 'Major builds, next', 34 if m else 30, T1, 800)
    note = 'Planned projects. Each gets a repo and real results once built.'
    if m:
        pr, n = para(gx + 4, 142, note, 19, W - 2 * gx, T3); b += pr; y = 142 + n * 28 + 20
    else:
        b += text(gx + 4, 138, note, 16, T3); y = 168
    cols = 1 if m else 3
    cw = (W - 2 * gx - (cols - 1) * 20) / cols
    tfs, dfs, cfs = (30, 21, 20) if m else (22, 15, 14)
    for i, (t, desc, stack, proves, c) in enumerate(ROADMAP):
        lines = wrap(desc.split(':')[0].split(';')[0].rstrip('.') + '.' if m else desc, dfs, cw - 52)
        sc, sh = chips(0, 0, [(x_, 'P') for x_ in stack], c, cw - 52, cfs, 32 if not m else 40, 10 if m else 8)
        h = 92 + len(lines) * dfs * 1.45 + 18 + sh + 54
        if not m:
            h = 300
        x = gx + (i % cols) * (cw + 20)
        yy = y + (i // cols) * (h + 20) if not m else y
        b += f'<g class="in" {d(i)}>' + panel(x, yy, cw, h, c)
        b += text(x + 26, yy + 38, f'P-{i+1:02d}', cfs, c, 800, 'm', ls=2)
        bw_ = 130 if m else 90
        b += (f'<rect x="{x+cw-bw_-22}" y="{yy+16 if m else yy+20}" width="{bw_}" height="{32 if m else 26}" rx="14" fill="none" stroke="{c}" stroke-dasharray="4 3"/>'
              + text(x + cw - 22 - bw_ / 2, yy + 39, 'PLANNED', 13 if not m else 20, c, 700, 'm', 'middle', 1))
        b += text(x + 26, yy + 76, t, tfs, T1, 800)
        for j, ln in enumerate(lines):
            b += text(x + 26, yy + 108 + j * dfs * 1.45, ln, dfs, T2)
        cy = yy + 108 + len(lines) * dfs * 1.45 + 4
        b += f'<g transform="translate({x+26},{cy:.0f})">{sc}</g>'
        b += text(x + 26, yy + h - 22, '◆ ' + proves, cfs, c, 700, 'm')
        b += '</g>'
        if m: y += h + 18
    H = (y + 10) if m else y + 2 * 320 + 10
    return frame(W, H, b, VI, CY, defs, 'ROADMAP')

# =============================================================== LAB (visual learning timeline)
STAGES = [('FOUNDATIONS', '基礎', '2022 – 2026', OK, 'U',
           ['Python', 'SQL', 'Statistics', 'scikit-learn', 'EDA', 'C++ & DSA']),
          ('LEARNING NOW', '修行', 'NOW', VI2, 'L',
           ['PyTorch', 'Transformers', 'LangChain', 'LangGraph', 'RAG']),
          ('UPCOMING', '未来', 'NEXT', CY, 'P',
           ['MCP agents', 'LoRA tuning', 'MLflow', 'YOLO'])]

def lab(m=False):
    W = 600 if m else 1200
    k = grade(art(1), RAMP_VIOLET)
    defs = fade('kf', 1, 0, 1, 0) + fade('kv', 0, 1, 1, 0)
    b = ''
    if m:
        b += masked('kv', datauri(k, W, 340, .5, .25, 1.2, 70), 0, 0, W, 340, .5)
        x0 = 32
        b += kicker(x0, 64, 'RESEARCH LAB // 研究室', VI2, 20)
        b += text(x0, 118, 'Learning path', 40, T1, 800)
        # method: 2x2 compact tiles
        tw_ = (W - 64 - 16) / 2; y = 150
        for i, (n_, t, _, c) in enumerate(METHOD):
            x = x0 + (i % 2) * (tw_ + 16); yy = y + (i // 2) * 84
            b += (f'<g class="in" {d(i)}>' + panel(x, yy, tw_, 70, c) + outline(x + 22, yy + 48, n_, 30, c)
                  + text(x + 80, yy + 44, t, 20, c, 800, 'm', ls=1) + '</g>')
        y += 2 * 84 + 30
        lx = x0 + 14
        top = y
        for i, (name, jp, when, c, st, items) in enumerate(STAGES):
            sc, sh = chips(0, 0, [(it, st) for it in items], c, W - 140, 20, 40, 10)
            h = 86 + sh + 24
            cls = 'class="pulse"' if st == 'L' else ''
            b += f'<circle cx="{lx}" cy="{y+34}" r="11" fill="{c if st=="U" else BG0}" stroke="{c}" stroke-width="3" {cls}/>'
            b += (f'<g class="in" {d(i)}>' + panel(x0 + 50, y, W - x0 - 50 - 24, h, c)
                  + text(x0 + 74, y + 44, name, 22, c, 800, 'm', ls=2) + text(W - 46, y + 44, when, 20, T3, 700, 'm', 'end')
                  + f'<g transform="translate({x0+74},{y+70})">{sc}</g></g>')
            y += h + 22
        rail = f'<rect x="{lx-1.5}" y="{top+34}" width="3" height="{y-top-90}" fill="{LINE2}"/>'
        b = b.replace(f'<circle cx="{lx}"', rail + f'<circle cx="{lx}"', 1)
        H = y + 20
    else:
        AW = 400
        b += masked('kf', datauri(k, AW, 600, .5, .2, 1.2, 70), 0, 0, AW, 600, .8)
        x0 = 300
        b += kicker(x0, 62, 'RESEARCH LAB // 研究室', VI2)
        b += text(x0, 106, 'Learning path', 34, T1, 800)
        # method strip
        nw = (W - x0 - 44 - 3 * 14) / 4; y = 132
        for i, (n_, t, _, c) in enumerate(METHOD):
            x = x0 + i * (nw + 14)
            b += (f'<g class="in" {d(i)}>' + panel(x, y, nw, 60, c) + outline(x + 20, y + 42, n_, 26, c)
                  + text(x + 70, y + 37, t, 15, c, 800, 'm', ls=1) + '</g>')
        # timeline rail
        y = 250; tl = W - x0 - 44
        sw = (tl - 2 * 24) / 3
        b += f'<rect x="{x0}" y="{y-1}" width="{tl}" height="2" fill="url(#acc)"/>'
        for i, (name, jp, when, c, st, items) in enumerate(STAGES):
            x = x0 + i * (sw + 24)
            cls = 'class="pulse"' if st == 'L' else ''
            b += f'<circle cx="{x+24}" cy="{y}" r="9" fill="{c if st=="U" else BG0}" stroke="{c}" stroke-width="2.5" {cls}/>'
            b += text(x + 42, y - 12, when, 15, c, 800, 'm', ls=1)
            sc, sh = chips(0, 0, [(it, st) for it in items], c, sw - 48, 15, 32, 8)
            ch = 236
            b += (f'<g class="in" {d(i)}>' + panel(x, y + 30, sw, ch, c)
                  + text(x + 24, y + 70, name, 16, c, 800, 'm', ls=2) + text(x + sw - 20, y + 70, jp, 18, T3, 400, 'j', 'end', 4)
                  + f'<line x1="{x+24}" x2="{x+sw-20}" y1="{y+86}" y2="{y+86}" stroke="{LINE2}" stroke-dasharray="2 4"/>'
                  + f'<g transform="translate({x+24},{y+102})">{sc}</g></g>')
            if i < 2:
                b += text(x + sw + 12, y + 30 + ch / 2, '›', 28, T3, 400, anchor='middle')
        H = 560
    return frame(W, H, b, VI, OR, defs, 'LAB.ACTIVE')

# =============================================================== ACHIEVEMENTS
def achievements(m=False):
    W = 600 if m else 1200
    s = grade(art(19), RAMP_ORANGE)
    defs = fade('sf', 1, 0, 1, 0) + fade('sv', 0, 1, 1, 0)
    b = ''
    if m:
        b += masked('sv', datauri(s, W, 280, .5, .2, 1.2, 70), 0, 0, W, 280, .5)
        b += kicker(32, 64, 'RECORD // 戦績', OR2, 18) + text(32, 112, 'Verified, not inflated', 34, T1, 800)
        tw_ = (W - 64 - 16) / 2; y = 150
        for i, (v, t, s_, c) in enumerate(ACHIEVE):
            x = 32 + (i % 2) * (tw_ + 16); yy = y + (i // 2) * 190
            b += (f'<g class="in" {d(i)}>' + panel(x, yy, tw_, 174, c) + text(x + 24, yy + 70, v, 54, c, 900)
                  + text(x + 24, yy + 110, t, 19, T1, 700))
            pr, n = para(x + 24, yy + 142, s_, 17, tw_ - 44, T3); b += pr + '</g>'
        H = y + 2 * 190 + 24
    else:
        b += masked('sf', datauri(s, 380, 340, .5, .2, 1.2, 70), 0, 0, 380, 340, .75)
        x0 = 290
        b += kicker(x0, 62, 'RECORD // 戦績', OR2) + text(x0, 104, 'Verified, not inflated', 30, T1, 800)
        tw_ = (W - x0 - 44 - 3 * 16) / 4
        for i, (v, t, s_, c) in enumerate(ACHIEVE):
            x = x0 + i * (tw_ + 16); y = 134
            b += (f'<g class="in" {d(i)}>' + panel(x, y, tw_, 160, c) + text(x + 24, y + 66, v, 50, c, 900)
                  + text(x + 24, y + 104, t, 17, T1, 700) + text(x + 24, y + 132, s_, 14, T3) + '</g>')
        H = 336
    return frame(W, H, b, OR, VI, defs, 'VERIFIED')

# =============================================================== CONTACT
def contact(m=False):
    W, H = (600, 540) if m else (1200, 320)
    l = grade(art(44), RAMP_ORANGE)
    defs = fade('cf', 1, 0, .1, 1) + fade('cv', 0, 1, 1, .05)
    b = masked('cv' if m else 'cf', datauri(l, W, H if not m else 300, .5, .55, 1.2, 70), 0, 0, W, H if not m else 300, .75)
    if m:
        x0 = 32
        b += kicker(x0, 270, 'OPEN CHANNEL // 通信', OK, 18)
        b += text(x0, 330, "Let's build something", 38, T1, 900) + text(x0, 376, 'that ships.', 38, OR2, 900)
        b += text(x0, 428, EMAIL, 24, T1, 700, 'm')
        b += text(x0, 464, 'Internships · entry-level AI/ML & data roles', 18, T2)
        b += f'<circle cx="{x0+6}" cy="{497}" r="6" fill="{OK}" class="pulse"/>' + text(x0 + 22, 503, 'TAP THIS CARD TO EMAIL', 15, OK, 700, 'm', ls=2)
    else:
        x0 = 56
        b += kicker(x0, 74, 'OPEN CHANNEL // 通信', OK)
        b += text(x0, 142, "Let's build something that ships.", 46, T1, 900)
        b += text(x0, 194, EMAIL, 26, OR2, 700, 'm')
        b += text(x0, 234, 'Open to internships and entry-level AI/ML & data roles.', 18, T2)
        b += f'<circle cx="{x0+6}" cy="{266}" r="6" fill="{OK}" class="pulse"/>' + text(x0 + 22, 272, 'CLICK THIS CARD TO EMAIL', 14, OK, 700, 'm', ls=2)
    return frame(W, H, b, OK, OR, defs, 'END.TRANSMISSION')

if __name__ == '__main__':
    jobs = dict(hero=hero, arsenal=arsenal, argus=argus, projects=projects, roadmap=roadmap, lab=lab,
                achievements=achievements, contact=contact)
    for n, f in jobs.items():
        save(f'{n}.svg', f(False)); save(f'm_{n}.svg', f(True))
    for i in range(len(DIVS)):
        save(f'div{i+1}.svg', divider(i)); save(f'm_div{i+1}.svg', divider(i, True))
    print('cards ok')
