"""Export data + artwork for the interactive portfolio site in docs/.

  python build_site.py "<anime-art dir>"
Writes docs/data.js (all text comes from build_cards.py DATA, one source of truth)
and docs/art/*.jpg (colour-graded artwork). The site itself is docs/index.html.
"""
import os, sys, json
import build_cards as bc
from design import grade, fit, RAMP_VIOLET, RAMP_CYAN, RAMP_RED, RAMP_ORANGE

HERE = os.path.dirname(os.path.abspath(__file__))
DOCS = os.path.join(HERE, 'docs'); ART_OUT = os.path.join(DOCS, 'art')
os.makedirs(ART_OUT, exist_ok=True)

def export(idx, ramp, name, w=720, h=1080, cy=.25, q=80):
    im = fit(grade(bc.art(idx), ramp), w, h, .5, cy)
    im.save(os.path.join(ART_OUT, name + '.jpg'), 'JPEG', quality=q, optimize=True, progressive=True)
    return f'art/{name}.jpg'

CAST = [(9, RAMP_VIOLET, 'minato', 'MINATO', '波風ミナト', 'Speed is a design decision.'),
        (3, RAMP_CYAN, 'itachi', 'ITACHI', 'うちはイタチ', 'See the whole system before you act.'),
        (17, RAMP_RED, 'zoro', 'ZORO', 'ロロノア・ゾロ', 'Discipline beats talent that skips practice.'),
        (30, RAMP_VIOLET, 'luffy', 'LUFFY', 'モンキー・D・ルフィ', 'Ship it, then make it legendary.'),
        (1, RAMP_CYAN, 'kakashi', 'KAKASHI', 'はたけカカシ', 'Learn by copying, master by understanding.'),
        (26, RAMP_ORANGE, 'goku', 'GOKU', '孫悟空', 'Every limit is a training target.'),
        (19, RAMP_RED, 'shanks', 'SHANKS', 'シャンクス', 'Bet on people and bold ideas.'),
        (8, RAMP_VIOLET, 'madara', 'MADARA', 'うちはマダラ', 'Architect for the long game.')]

def hexify(v):
    return v if isinstance(v, str) else v

def main():
    cast = [dict(img=export(i, r, slug), name=n, jp=jp, line=line) for i, r, slug, n, jp, line in CAST]
    sect = dict(hero=export(9, RAMP_VIOLET, 'hero_bg', 1600, 1000, .25, 72),
                argus=export(3, RAMP_CYAN, 'argus_bg', 900, 1200, .25),
                challan=export(17, RAMP_RED, 'challan_bg', 900, 1100, .2),
                lab=export(1, RAMP_VIOLET, 'lab_bg', 900, 1100, .2),
                roadmap=export(34, RAMP_VIOLET, 'roadmap_bg', 1600, 900, .35, 72),
                contact=export(44, RAMP_ORANGE, 'contact_bg', 1600, 900, .55, 72))
    data = dict(
        name=' '.join(bc.NAME), role=bc.ROLE, intro=bc.INTRO, edu=bc.EDU, email=bc.EMAIL,
        focus=[f for f, _ in bc.FOCUS],
        arsenal=[dict(name=n, jp=jp, color=c, items=[dict(t=t, s=s) for t, s in items]) for n, jp, c, items in bc.ARSENAL],
        argus=dict(sub=bc.ARGUS_SUB, problem=bc.ARGUS_PROBLEM, points=bc.ARGUS_POINTS,
                   flow=[dict(t=t, s=s, c=c) for t, s, c in bc.ARGUS_FLOW],
                   metrics=[dict(v=v, l=l, c=c) for v, l, c in bc.ARGUS_METRICS], stack=bc.ARGUS_STACK),
        challan=bc.CHALLAN, cpp=[dict(t=t, d=d_, s=s) for t, d_, s in bc.CPP],
        roadmap=[dict(t=t, d=d_, stack=st, proves=p, c=c) for t, d_, st, p, c in bc.ROADMAP],
        method=[dict(n=n, t=t, d=d_, c=c) for n, t, d_, c in bc.METHOD],
        stages=[dict(name=n, jp=jp, when=w, c=c, s=s, items=it) for n, jp, w, c, s, it in bc.STAGES],
        achieve=[dict(v=v, t=t, s=s, c=c) for v, t, s, c in bc.ACHIEVE],
        cast=cast, art=sect,
        links=dict(github='https://github.com/harry9855', linkedin='https://www.linkedin.com/in/hardik-jain-1050hj/',
                   kaggle='https://www.kaggle.com/hardikjain9855',
                   argus='https://github.com/harry9855/Argus-AI-Based-Stock-Market-Forecasting-and-Intelligence-System',
                   trading='https://github.com/harry9855/-High-Performance-Trading-Engine',
                   profiler='https://github.com/harry9855/IntelliProfiler'),
        stats=json.load(open(os.path.join(HERE, 'stats.json'), encoding='utf8')),
    )
    with open(os.path.join(DOCS, 'data.js'), 'w', encoding='utf8') as f:
        f.write('window.PROFILE = ' + json.dumps(data, ensure_ascii=False) + ';\n')
    import shutil
    shutil.copy(os.path.join(HERE, 'assets', 'me.jpg'), os.path.join(DOCS, 'art', 'me.jpg'))
    print('site data ok', len(cast), 'characters')

if __name__ == '__main__':
    main()
