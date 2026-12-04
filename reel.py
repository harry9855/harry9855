"""Animated anime reel (SVG + SMIL, GitHub-safe): slanted manga panels, slow pan, rolling spotlight.

  python reel.py "<anime-art dir>"   -> assets/reel.svg, assets/m_reel.svg
"""
import os, sys
from PIL import Image
from design import *

ART = sys.argv[1] if len(sys.argv) > 1 else 'D:/Hardik Coding/anime-assets'
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'assets')
FILES = [f for f in sorted(os.listdir(ART)) if f.lower().endswith(('.jpg', '.jpeg', '.png'))]
def art(i): return Image.open(os.path.join(ART, FILES[i])).convert('RGB')

# (art index, ramp, caption, japanese)
CAST = [(9, RAMP_VIOLET, 'MINATO', '波風'), (3, RAMP_CYAN, 'ITACHI', 'イタチ'), (17, RAMP_RED, 'ZORO', 'ゾロ'),
        (30, RAMP_VIOLET, 'LUFFY', 'ルフィ'), (1, RAMP_CYAN, 'KAKASHI', 'カカシ'), (26, RAMP_ORANGE, 'GOKU', '悟空'),
        (19, RAMP_RED, 'SHANKS', 'シャンクス'), (8, RAMP_VIOLET, 'MADARA', 'マダラ')]

def reel(m=False):
    cast = CAST[:4] if m else CAST
    W, H = (600, 340) if m else (1200, 380)
    n = len(cast); sl = 34 if not m else 28          # slant
    pw = (W + sl * (n - 1)) / n
    slot = 2.2; T = slot * n                          # spotlight cycle seconds
    defs, body, labels = '', '', ''
    for i, (idx, ramp, name, jp) in enumerate(cast):
        x0 = i * (pw - sl)
        poly = f'{x0+sl:.1f},0 {x0+pw:.1f},0 {x0+pw-sl:.1f},{H} {x0:.1f},{H}'
        defs += f'<clipPath id="p{i}"><polygon points="{poly}"/></clipPath>'
        href = datauri(grade(art(idx), ramp), pw, H + 60, .5, .22, 1.15, 66)
        s0, s1 = i / n, (i + 1) / n
        kt = f'0;{max(s0,0.001):.3f};{(s0+s1)/2:.3f};{min(s1,.999):.3f};1'
        dur = f'{T:.1f}s'
        body += (f'<g clip-path="url(#p{i})">'
                 f'<image href="{href}" x="{x0:.1f}" y="-60" width="{pw:.1f}" height="{H+60}" preserveAspectRatio="xMidYMid slice">'
                 f'<animateTransform attributeName="transform" type="translate" values="0 0;0 50;0 0" dur="{14+i%3*3}s" begin="-{i*1.7:.1f}s" repeatCount="indefinite"/></image>'
                 f'<rect x="{x0:.1f}" y="0" width="{pw:.1f}" height="{H}" fill="{BG0}" opacity=".6">'
                 f'<animate attributeName="opacity" values=".62;.62;.04;.62;.62" keyTimes="{kt}" dur="{dur}" repeatCount="indefinite"/></rect>'
                 f'</g><polygon points="{poly}" fill="none" stroke="{BG0}" stroke-width="5"/>')
        cx = x0 + pw / 2
        fs = 15 if not m else 20
        labels += (f'<g opacity="0"><animate attributeName="opacity" values="0;0;1;0;0" keyTimes="{kt}" dur="{dur}" repeatCount="indefinite"/>'
                   + text(cx, H - 54, jp, fs + 3, OR2, 700, 'j', 'middle', 3)
                   + text(cx, H - 30, name, fs, T1, 800, 'm', 'middle', 3) + '</g>')
    defs += (f'<linearGradient id="shade" x1="0" x2="0" y1="0" y2="1"><stop offset=".45" stop-color="{BG0}" stop-opacity="0"/>'
             f'<stop offset="1" stop-color="{BG0}" stop-opacity=".92"/></linearGradient>'
             f'<linearGradient id="topshade" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="{BG0}" stop-opacity=".85"/>'
             f'<stop offset=".3" stop-color="{BG0}" stop-opacity="0"/></linearGradient>')
    over = f'<rect width="{W}" height="{H}" fill="url(#shade)"/><rect width="{W}" height="{H}" fill="url(#topshade)"/>'
    k = 18 if m else 15
    over += kicker(24 if m else 36, 40 if m else 44, 'CREW // 仲間 · THE CHARACTERS WHO SHAPED MY GRIND', OR, k) if not m else kicker(24, 40, 'CREW // 仲間', OR, k)
    over += text(W - (24 if m else 36), 40 if m else 44, 'AI · ML · GENAI · AGENTS', k, VI2, 700, 'm', 'end', 2)
    return frame(W, H, body + over + labels, OR, VI, defs, '', grid=False)

def kicker(x, y, t, c, size=15):
    return f'<rect x="{x}" y="{y-size+2}" width="4" height="{size-2}" fill="{c}"/>' + text(x + 14, y, t, size, c, 700, 'm', ls=2.5)

if __name__ == '__main__':
    open(os.path.join(OUT, 'reel.svg'), 'w', encoding='utf8').write(reel())
    open(os.path.join(OUT, 'm_reel.svg'), 'w', encoding='utf8').write(reel(True))
    print('reel ok', os.path.getsize(os.path.join(OUT, 'reel.svg')) // 1024, 'KB')
