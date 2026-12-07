"""Live GitHub telemetry -> assets/telemetry.svg + assets/m_telemetry.svg

Every number comes from public GitHub data (contribution calendar + repos API).
Run:  python build_stats.py [--live]   (the daily workflow runs with --live)
"""
import re, sys, json, os, math, datetime, collections, urllib.request
from design import *

USER = 'harry9855'
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'assets')

def get(url, tries=3):
    h = {'User-Agent': 'Mozilla/5.0 (profile-telemetry)'}
    if os.environ.get('GITHUB_TOKEN') and 'api.github.com' in url:
        h['Authorization'] = 'Bearer ' + os.environ['GITHUB_TOKEN']
    for i in range(tries):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=h), timeout=30).read().decode()
        except Exception as e:
            print(f'fetch failed ({i + 1}/{tries}) {url}: {e}', file=sys.stderr)
            if i == tries - 1: raise
            import time; time.sleep(5 * (i + 1))

def collect():
    html = get(f'https://github.com/users/{USER}/contributions')
    cells = {}
    for m in re.finditer(r'data-date="([\d-]+)" id="(contribution-day-component-[\d-]+)" data-level="(\d)"', html):
        cells[m.group(2)] = [m.group(1), int(m.group(3)), 0]
    for m in re.finditer(r'for="(contribution-day-component-[\d-]+)"[^>]*>([^<]*)</tool-tip>', html):
        n = re.match(r'([\d,]+) contribution', m.group(2))
        if m.group(1) in cells and n: cells[m.group(1)][2] = int(n.group(1).replace(',', ''))
    repos = json.loads(get(f'https://api.github.com/users/{USER}/repos?per_page=100&type=owner'))
    code = collections.Counter()
    for r in repos:
        if r.get('fork'): continue
        try:
            for lang, n in json.loads(get(r['languages_url'])).items(): code[lang] += n
        except Exception:
            pass
    S = summarise(sorted(cells.values()), repos)
    S['code'] = code.most_common()
    return S

def summarise(days, repos):
    own = [r for r in repos if not r.get('fork')]
    monthly = collections.OrderedDict()
    for dt, _, c in days: monthly[dt[:7]] = monthly.get(dt[:7], 0) + c
    best = cur = 0
    for _, _, c in days: cur = cur + 1 if c else 0; best = max(best, cur)
    langs = collections.Counter((r.get('language') or 'Other') for r in own)
    years = collections.Counter(r['created_at'][:4] for r in own)
    recent = [(r['name'].strip('-'), r['pushed_at'][:10]) for r in sorted([r for r in own if r['name'].lower() != USER], key=lambda r: r['pushed_at'], reverse=True)[:5]]
    return dict(days=days, monthly=monthly, langs=langs.most_common(), years=sorted(years.items()),
                total=sum(c for *_, c in days), active=sum(1 for *_, c in days if c), best_streak=best,
                repos=len(own), recent=recent, synced=datetime.date.today().isoformat())

LEVEL = ['#151C30', '#3B2A7E', '#7A55E8', '#E08A12', '#FFB52E']
LANGC = {'C++': OR, 'HTML': RED, 'Python': CY, 'Jupyter Notebook': VI, 'PowerShell': VI2, 'CSS': CY2,
         'Java': RED2, 'Other': '#475569'}
MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split()

def tile(x, y, w, h, value, label, sub, color, i, vs=46):
    return (f'<g class="in" {d(i)}>' + panel(x, y, w, h, color) +
            text(x + 24, y + 40, label, 13, color, 700, 'm', ls=2) +
            text(x + 22, y + 40 + vs, str(value), vs, T1, 800) +
            text(x + 24, y + h - 18, sub, 14, T3) + '</g>')

def heatmap(x, y, days, cell, gap, label_size=13):
    out = ''
    step = cell + gap
    last_m = None
    for i, (dt, lvl, c) in enumerate(days):
        wk, dw = divmod(i, 7)
        cx, cy = x + wk * step, y + dw * step
        out += (f'<rect x="{cx}" y="{cy}" width="{cell}" height="{cell}" rx="{max(2, cell//5)}" fill="{LEVEL[lvl]}" '
                f'class="{"popglow" if lvl else "pop"}" style="animation-delay:{wk*0.03:.2f}s{"," + f"{wk*0.03+.6:.2f}s" if lvl else ""}"><title>{c} on {dt}</title></rect>')
        m = int(dt[5:7])
        if dw == 0 and m != last_m:
            if 1 <= wk < 52 or (wk == 0 and int(days[7][0][5:7]) == m): out += text(cx, y - 10, MON[m - 1], label_size, T3, 500, 'm')
            last_m = m
    if label_size:
        for r, nm in ((1, 'Mon'), (3, 'Wed'), (5, 'Fri')):
            out += text(x - 10, y + r * step + cell * .8, nm, label_size - 1, T3, 400, 'm', 'end')
    return out

def heat_legend(x, y, cell=14):
    out = text(x, y + cell - 2, 'less', 13, T3, 400, 'm', 'end')
    for i, c in enumerate(LEVEL):
        out += f'<rect x="{x + 8 + i*(cell+4)}" y="{y}" width="{cell}" height="{cell}" rx="3" fill="{c}"/>'
    return out + text(x + 8 + 5*(cell+4) + 4, y + cell - 2, 'more', 13, T3, 400, 'm')

def area(x, y, w, h, monthly, fs=13):
    ks, vs = list(monthly.keys()), list(monthly.values())
    mx = max(max(vs), 1); top = math.ceil(mx / 5) * 5
    n = len(vs); px = lambda i: x + i * w / (n - 1); py = lambda v: y + h - v / top * h
    out = ''
    for g in range(0, top + 1, 5):
        out += f'<line x1="{x}" x2="{x+w}" y1="{py(g):.1f}" y2="{py(g):.1f}" stroke="{LINE2}" stroke-width="1" stroke-dasharray="2 5"/>'
        out += text(x - 10, py(g) + 4, g, fs, T3, 400, 'm', 'end')
    pts = ' '.join(f'{px(i):.1f},{py(v):.1f}' for i, v in enumerate(vs))
    out += f'<polygon points="{x},{y+h} {pts} {x+w},{y+h}" fill="url(#areaG)"/>'
    out += f'<polyline points="{pts}" fill="none" stroke="url(#lineG)" stroke-width="3" stroke-linejoin="round" class="draw"/>'
    for i, (k, v) in enumerate(zip(ks, vs)):
        out += f'<circle cx="{px(i):.1f}" cy="{py(v):.1f}" r="{4 if v else 2.5}" fill="{BG0}" stroke="{OR2 if v else LINE2}" stroke-width="2"><title>{v} in {k}</title></circle>'
        if i % 2 == (n - 1) % 2:
            out += text(px(i), y + h + 22, MON[int(k[5:])-1], fs, T3, 400, 'm', 'middle')
    im = vs.index(mx); right = px(im) > x + w * .55
    out += (f'<line x1="{px(im):.1f}" x2="{px(im):.1f}" y1="{py(mx):.1f}" y2="{y+h}" stroke="{OR}" stroke-dasharray="3 4" opacity=".7"/>'
            + text(px(im) + (-10 if right else 10), py(mx) - 10, f'peak · {mx} in {MON[int(ks[im][5:])-1]} {ks[im][:4]}', fs + 1, OR2, 700, 'm', 'end' if right else 'start'))
    return out

def donut(cx, cy, r, sw, langs, total):
    out, a0 = '', -math.pi / 2
    circ = 2 * math.pi * r
    off = 0
    for i, (lang, n) in enumerate(langs):
        frac = n / total
        out += (f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="{LANGC.get(lang, T3)}" stroke-width="{sw}" '
                f'stroke-dasharray="{max(frac*circ-3,1):.1f} {circ:.1f}" stroke-dashoffset="{-off:.1f}" '
                f'transform="rotate(-90 {cx} {cy})"><title>{lang}: {n}</title></circle>')
        off += frac * circ
    out += f'<circle cx="{cx}" cy="{cy}" r="{r+sw/2+8}" fill="none" stroke="{LINE2}" stroke-dasharray="2 6" class="spin"/>'
    out += text(cx, cy + 8, total, 38, T1, 800, anchor='middle') + text(cx, cy + 30, 'REPOS', 12, T3, 700, 'm', 'middle', 2)
    return out

def donut_legend(x, y, langs, fs=15, lh=27, cw=118):
    out = ''
    for i, (lang, n) in enumerate(langs):
        nm = 'No language' if lang == 'Other' else lang.replace('Jupyter Notebook', 'Jupyter')
        out += f'<rect x="{x}" y="{y + i*lh - 11}" width="12" height="12" rx="3" fill="{LANGC.get(lang, T3)}"/>'
        out += text(x + 22, y + i * lh, nm, fs, T2) + text(x + cw, y + i * lh, n, fs, T1, 700, 'm', 'end')
    return out

def bars(x, y, w, h, years, fs=14):
    mx = max(v for _, v in years); n = len(years); bw = w / n * .55
    out = f'<line x1="{x}" x2="{x+w}" y1="{y+h}" y2="{y+h}" stroke="{LINE2}"/>'
    for i, (yr, v) in enumerate(years):
        bx = x + (i + .5) * w / n - bw / 2; bh = v / mx * (h - 30)
        out += (f'<rect x="{bx:.1f}" y="{y+h-bh:.1f}" width="{bw:.1f}" height="{bh:.1f}" rx="5" fill="url(#barG)" class="grow" {d(i,.12)}><title>{v} repos created in {yr}</title></rect>'
                + text(bx + bw / 2, y + h - bh - 9, v, fs + 2, T1, 800, 'm', 'middle')
                + text(bx + bw / 2, y + h + 22, yr, fs, T3, 400, 'm', 'middle'))
    return out

DEFS = f'''<linearGradient id="areaG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{OR}" stop-opacity=".38"/><stop offset="1" stop-color="{VI}" stop-opacity="0"/></linearGradient>
<linearGradient id="lineG" x1="0" x2="1"><stop offset="0" stop-color="{VI2}"/><stop offset="1" stop-color="{OR2}"/></linearGradient>
<linearGradient id="barG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{CY}"/><stop offset="1" stop-color="{VI}" stop-opacity=".55"/></linearGradient>'''

def activity(x, y, w, recent, synced, fs=14, rowh=34, namew=300):
    today = datetime.date.fromisoformat(synced)
    ages = [(n, (today - datetime.date.fromisoformat(p)).days, p) for n, p in recent]
    mx = max(max(a for _, a, _ in ages), 30)
    bw = w - namew - 120
    out = ''
    for i, (n, a, p) in enumerate(ages):
        yy = y + i * rowh
        nm = n if len(n) <= 28 else n[:26] + '…'
        c = OK if a <= 30 else CY if a <= 180 else VI2
        if namew == 0:
            out += text(x, yy + fs * .9, nm, fs, T2); yy += fs + 8
        else:
            out += text(x, yy + fs * .9, nm, fs, T2)
        out += f'<rect x="{x+namew}" y="{yy+2}" width="{bw}" height="{min(rowh-14, 22)}" rx="4" fill="{LINE}"/>'
        out += f'<rect x="{x+namew}" y="{yy+2}" width="{max(bw*(1-a/mx),6):.0f}" height="{min(rowh-14, 22)}" rx="4" fill="{c}" fill-opacity=".8"><title>last push {p}</title></rect>'
        out += text(x + namew + bw + 12, yy + fs * .9, 'today' if a == 0 else f'{a}d ago', fs, T1, 700, 'm')
    return out

def codebars(x, y, w, code, fs=14, rowh=30, namew=150, top=6):
    tot = sum(n for _, n in code) or 1
    out = ''
    rest = sum(n for _, n in code[top:])
    rows = code[:top] + ([('Other', rest)] if rest else [])
    mx = rows[0][1] if rows else 1
    bw = w - namew - 70
    for i, (lang, n) in enumerate(rows):
        yy = y + i * rowh
        c = LANGC.get(lang, T3)
        out += text(x, yy + fs * .9, lang.replace('Jupyter Notebook', 'Jupyter'), fs, T2)
        out += f'<rect x="{x+namew}" y="{yy+2}" width="{bw}" height="{min(rowh-12, 20)}" rx="4" fill="{LINE}"/>'
        out += (f'<rect x="{x+namew}" y="{yy+2}" width="{max(bw*n/mx, 4):.0f}" height="{min(rowh-12, 20)}" rx="4" fill="{c}" fill-opacity=".85" class="grow" style="transform-origin:left;animation-name:growx;animation-delay:{i*.1:.1f}s">'
                f'<title>{lang}: {n:,} bytes</title></rect>')
        out += text(x + namew + bw + 10, yy + fs * .9, f'{100*n/tot:.0f}%', fs, T1, 700, 'm')
    return out

def caption(x, y, t, color=CY, size=14):
    return text(x, y, t, size, color, 700, 'm', ls=2)

def desktop(S):
    W, H = 1200, 1060
    b = caption(44, 56, 'LIVE TELEMETRY  //  観測', CY, 15)
    b += text(44, 96, 'GitHub activity, measured', 32, T1, 800)
    b += text(W - 44, 56, f'source · github.com/{USER}', 14, T3, 400, 'm', 'end')
    b += text(W - 44, 78, f'auto-synced daily · {S["synced"]}', 14, T3, 400, 'm', 'end')
    tw_ = (W - 88 - 3 * 16) / 4
    for i, (v, l, s_, c) in enumerate([
        (S['total'], 'CONTRIBUTIONS', 'last 12 months', OR), (S['active'], 'ACTIVE DAYS', 'days with ≥1 contribution', VI2),
        (f"{S['best_streak']}d", 'LONGEST STREAK', 'consecutive active days', CY), (S['repos'], 'PUBLIC REPOS', 'owned, non-fork', OK)]):
        b += tile(44 + i * (tw_ + 16), 124, tw_, 120, v, l, s_, c, i)
    b += caption(44, 292, 'CONTRIBUTION HEATMAP · 12 MONTHS', OR)
    b += heat_legend(W - 150, 280)
    b += heatmap(88, 330, S['days'], 16, 4)
    y2 = 500
    b += panel(44, y2, 560, 260, VI) + caption(70, y2 + 36, 'MONTHLY CONTRIBUTIONS', VI2)
    b += area(100, y2 + 70, 480, 140, S['monthly'])
    b += panel(620, y2, 330, 260, OR) + caption(646, y2 + 36, 'PRIMARY LANGUAGE', OR)
    b += donut(722, y2 + 150, 62, 20, S['langs'], S['repos']) + donut_legend(812, y2 + 78, S['langs'][:7], 14, 24, 118)
    b += panel(966, y2, 190, 260, CY) + caption(990, y2 + 36, 'REPOS / YEAR', CY)
    b += bars(990, y2 + 70, 150, 150, S['years'], 13)
    y3 = 780
    hw = (W - 88 - 20) / 2
    b += panel(44, y3, hw, 250, OK) + caption(70, y3 + 36, 'RECENT PUSHES', OK)
    b += text(44 + hw - 24, y3 + 36, 'full bar = today', 13, T3, 400, 'm', 'end')
    b += activity(70, y3 + 64, hw - 50, S['recent'], S['synced'], 15, 34, 230)
    b += panel(64 + hw, y3, hw, 250, VI) + caption(90 + hw, y3 + 36, 'CODE VOLUME BY LANGUAGE', VI2)
    b += text(W - 68, y3 + 36, 'bytes · notebooks excluded', 13, T3, 400, 'm', 'end')
    b += codebars(90 + hw, y3 + 64, hw - 50, [c for c in S.get('code', []) if c[0] != 'Jupyter Notebook'], 15, 25, 140, 6)
    b += text(44, H - 14, 'Language = primary language GitHub assigns each repository (count of repos, not lines of code).', 12, T3, 400)
    return frame(W, H, b, CY, VI, DEFS)

def mobile(S):
    W = 600
    b = caption(32, 52, 'LIVE TELEMETRY // 観測', CY, 18)
    b += text(32, 96, 'GitHub activity', 36, T1, 800)
    b += text(32, 128, f'auto-synced daily · {S["synced"]}', 18, T3, 400, 'm')
    tw_ = (W - 64 - 16) / 2
    for i, (v, l, s_, c) in enumerate([
        (S['total'], 'CONTRIBUTIONS', 'last 12 months', OR), (S['active'], 'ACTIVE DAYS', 'with ≥1 contribution', VI2),
        (f"{S['best_streak']}d", 'BEST STREAK', 'consecutive days', CY), (S['repos'], 'PUBLIC REPOS', 'owned, non-fork', OK)]):
        x = 32 + (i % 2) * (tw_ + 16); y = 156 + (i // 2) * 146
        b += (f'<g class="in" {d(i)}>' + panel(x, y, tw_, 130, c) + text(x + 22, y + 38, l, 16, c, 700, 'm', ls=1)
              + text(x + 20, y + 92, str(v), 50, T1, 800) + text(x + 22, y + 118, s_, 17, T3) + '</g>')
    y = 480
    b += caption(32, y, 'HEATMAP · 12 MONTHS', OR, 18)
    half = (len(S['days']) // 14) * 7
    b += heatmap(78, y + 50, S['days'][:half], 15, 3, 15)
    b += heatmap(78, y + 240, S['days'][half:], 15, 3, 15)
    y = 905
    b += panel(24, y, W - 48, 330, VI) + caption(50, y + 44, 'MONTHLY CONTRIBUTIONS', VI2, 18)
    b += area(80, y + 90, W - 130, 170, S['monthly'], 16)
    y = 1260
    b += panel(24, y, W - 48, 300, OR) + caption(50, y + 44, 'PRIMARY LANGUAGE', OR, 18)
    b += donut(150, y + 170, 72, 22, S['langs'], S['repos']) + donut_legend(280, y + 92, S['langs'][:7], 18, 30, 260)
    y = 1585
    b += panel(24, y, W - 48, 290, CY) + caption(50, y + 44, 'REPOS CREATED / YEAR', CY, 18)
    b += bars(70, y + 80, W - 140, 160, S['years'], 18)
    y += 314
    b += panel(24, y, W - 48, 470, OK) + caption(50, y + 44, 'RECENT PUSHES', OK, 18)
    b += activity(50, y + 80, W - 100, S['recent'], S['synced'], 20, 64, 0)
    y += 494
    b += panel(24, y, W - 48, 330, VI) + caption(50, y + 44, 'CODE VOLUME · LANGUAGE', VI2, 18) + text(W - 50, y + 44, 'no notebooks', 18, T3, 400, 'm', 'end')
    b += codebars(50, y + 80, W - 100, [c for c in S.get('code', []) if c[0] != 'Jupyter Notebook'], 20, 34, 150, 6)
    return frame(W, y + 360, b, CY, VI, DEFS)

if __name__ == '__main__':
    cache = os.path.join(HERE, 'stats.json')
    if '--live' in sys.argv:
        try:
            S = collect()
            if not S['days']: raise RuntimeError('contribution graph returned no days (page markup changed?)')
            json.dump(S, open(cache, 'w'), indent=1)
        except Exception as e:
            # keep the profile intact: re-render from the last good stats.json instead of failing the run
            print(f'::warning::live refresh failed, using cached stats.json: {e}')
            S = json.load(open(cache)); S['monthly'] = collections.OrderedDict(S['monthly'])
    else:
        S = json.load(open(cache)); S.setdefault('synced', datetime.date.today().isoformat())
        S['monthly'] = collections.OrderedDict(S['monthly'])
    os.makedirs(OUT, exist_ok=True)
    open(os.path.join(OUT, 'telemetry.svg'), 'w', encoding='utf8').write(desktop(S))
    msvg = re.sub(r'font-size="(\d+(?:\.\d+)?)"', lambda mm: f'font-size="{max(float(mm.group(1)), 20):g}"', mobile(S))
    open(os.path.join(OUT, 'm_telemetry.svg'), 'w', encoding='utf8').write(msvg)
    print('telemetry ok', S['total'], S['active'])
