"""Shared design system for the profile SVGs (palette, frame, text, charts)."""
import io, base64
from PIL import Image, ImageFilter, ImageOps

# ---- palette (anime-cyberpunk research lab)
BG0, BG1, BG2 = '#080B14', '#0D1220', '#111827'
LINE, LINE2 = '#1E293B', '#2A3550'
OR, OR2 = '#FF9D00', '#FFB52E'
RED, RED2 = '#FF4D6D', '#E83E5B'
VI, VI2 = '#8B5CF6', '#A78BFA'
CY, CY2 = '#38BDF8', '#22D3EE'
OK = '#34D399'
T1, T2, T3 = '#F8FAFC', '#CBD5E1', '#94A3B8'
SANS = "'Segoe UI','Inter','Helvetica Neue',Ubuntu,Arial,sans-serif"
MONO = "'JetBrains Mono','Cascadia Code','Fira Code',Consolas,monospace"
JP = "'Yu Gothic','Meiryo','Hiragino Sans','Noto Sans CJK JP',sans-serif"

def esc(t):
    return str(t).replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')

def tw(text, size, k=0.56):
    """rough text width"""
    return len(text) * size * k

# ---- image pipeline
def _hex(c): c = c.lstrip('#'); return tuple(int(c[i:i+2], 16) for i in (0, 2, 4))

def grade(im, stops):
    """Map luminance through a colour ramp -> cohesive duotone art."""
    g = ImageOps.autocontrast(ImageOps.grayscale(im), cutoff=1)
    lut = []
    for ch in range(3):
        for v in range(256):
            x = v / 255
            for (a, ca), (b, cb) in zip(stops, stops[1:]):
                if a <= x <= b:
                    t = (x - a) / (b - a) if b > a else 0
                    lut.append(round(_hex(ca)[ch] * (1 - t) + _hex(cb)[ch] * t)); break
    return Image.merge('RGB', [g.point(lut[i*256:(i+1)*256]) for i in range(3)])

RAMP_VIOLET = [(0, BG0), (.35, '#24124F'), (.62, VI), (.84, OR), (1, '#FFE9C2')]
RAMP_CYAN = [(0, BG0), (.35, '#0E2A4A'), (.62, '#5B4BD8'), (.82, CY), (1, '#E6FBFF')]
RAMP_RED = [(0, BG0), (.35, '#3B0D1F'), (.62, RED2), (.84, OR), (1, '#FFF1D6')]
RAMP_ORANGE = [(0, BG0), (.4, '#3A1D05'), (.7, OR), (1, '#FFF1D6')]

def fit(im, w, h, cx=.5, cy=.3):
    r = max(w / im.width, h / im.height)
    im = im.resize((round(im.width * r), round(im.height * r)), Image.LANCZOS)
    x = int((im.width - w) * cx); y = int((im.height - h) * cy)
    return im.crop((x, y, x + w, y + h))

def datauri(im, w, h, cx=.5, cy=.3, scale=2, q=82, sharpen=False):
    im = fit(im, int(w * scale), int(h * scale), cx, cy)
    if sharpen: im = im.filter(ImageFilter.UnsharpMask(radius=2, percent=70, threshold=2))
    b = io.BytesIO(); im.save(b, 'JPEG', quality=q, subsampling=0, optimize=True)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()

# ---- svg primitives
CSS = f"""<style>
.s{{font-family:{SANS}}} .m{{font-family:{MONO}}} .j{{font-family:{JP}}}
text:not([fill]){{fill:{T1}}}
.in{{animation:in .8s cubic-bezier(.2,.7,.2,1) backwards}}
@keyframes in{{from{{opacity:0;transform:translateY(10px)}}}}
.pulse{{animation:pulse 2.6s ease-in-out infinite}} @keyframes pulse{{0%,100%{{opacity:.35}}50%{{opacity:1}}}}
.scan{{animation:scan 7s linear infinite}} @keyframes scan{{from{{transform:translateX(-400px)}}to{{transform:translateX(1600px)}}}}
.flow{{stroke-dasharray:5 7;animation:flow 1.4s linear infinite}} @keyframes flow{{to{{stroke-dashoffset:-24}}}}
.spin{{transform-box:fill-box;transform-origin:center;animation:spin 40s linear infinite}} @keyframes spin{{to{{transform:rotate(360deg)}}}}
.spinr{{transform-box:fill-box;transform-origin:center;animation:spin 60s linear infinite reverse}}
.draw{{stroke-dasharray:2400;animation:draw 2.4s ease-out backwards}} @keyframes draw{{from{{stroke-dashoffset:2400}}}}
.type{{transform-box:fill-box;transform-origin:left;animation:type 2.2s steps(38) .6s backwards}} @keyframes type{{from{{transform:scaleX(0)}}}}
.caret{{animation:caret 1s steps(1) infinite}} @keyframes caret{{50%{{opacity:0}}}}
.scanY{{animation:scanY 4.5s ease-in-out infinite}} @keyframes scanY{{0%{{transform:translateY(0);opacity:0}}10%{{opacity:1}}90%{{opacity:1}}100%{{transform:translateY(var(--d,380px));opacity:0}}}}
.pop{{animation:pop .5s ease-out backwards}} @keyframes pop{{from{{opacity:0;transform:scale(.3)}}}}
.popglow{{animation:pop .5s ease-out backwards,glow 3.2s ease-in-out infinite}}
.glow{{animation:glow 3.2s ease-in-out infinite}} @keyframes glow{{0%,100%{{opacity:.55}}50%{{opacity:1}}}}
.growx{{}} @keyframes growx{{from{{transform:scaleX(0)}}}}
.grow{{transform-box:fill-box;transform-origin:bottom;animation:grow 1.1s cubic-bezier(.2,.7,.2,1) backwards}} @keyframes grow{{from{{transform:scaleY(0)}}}}
</style>"""

def d(i, step=.08):  # animation delay attr
    return f'style="animation-delay:{i*step:.2f}s"'

def frame(w, h, body, accent=OR, accent2=VI, defs='', tag='', grid=True):
    c = 26
    corners = ''.join(
        f'<path d="M{x} {y+dy*c}V{y}H{x+dx*c}" stroke="{accent if i%3==0 else accent2}" stroke-width="2.5" fill="none"/>'
        for i, (x, y, dx, dy) in enumerate([(10, 10, 1, 1), (w-10, 10, -1, 1), (10, h-10, 1, -1), (w-10, h-10, -1, -1)]))
    gridp = (f'<pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">'
             f'<path d="M32 0H0V32" fill="none" stroke="{LINE}" stroke-width=".6" opacity=".55"/></pattern>')
    tagsvg = ''
    if tag:
        tagsvg = (f'<text x="{w-30}" y="{h-20}" text-anchor="end" class="m" font-size="12" '
                  f'fill="{T3}" opacity=".7" letter-spacing="2">{esc(tag)}</text>')
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">
{CSS}
<defs>
<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{BG2}"/><stop offset=".55" stop-color="{BG1}"/><stop offset="1" stop-color="{BG0}"/></linearGradient>
<linearGradient id="sweep" x1="0" x2="1"><stop offset="0" stop-color="{accent}" stop-opacity="0"/><stop offset=".5" stop-color="{accent}"/><stop offset="1" stop-color="{accent2}" stop-opacity="0"/></linearGradient>
<linearGradient id="acc" x1="0" x2="1"><stop offset="0" stop-color="{accent}"/><stop offset="1" stop-color="{accent2}"/></linearGradient>
<clipPath id="card"><rect x="1" y="1" width="{w-2}" height="{h-2}" rx="20"/></clipPath>
{gridp}
{defs}
</defs>
<rect x="1" y="1" width="{w-2}" height="{h-2}" rx="20" fill="url(#bg)"/>
{f'<rect x="1" y="1" width="{w-2}" height="{h-2}" rx="20" fill="url(#grid)"/>' if grid else ''}
<g clip-path="url(#card)">{body}</g>
<rect x="1" y="1" width="{w-2}" height="{h-2}" rx="20" fill="none" stroke="{LINE2}" stroke-width="1.5"/>
<rect x="0" y="1" width="380" height="2" fill="url(#sweep)" class="scan"/>
{corners}
{tagsvg}
</svg>'''

def text(x, y, t, size=18, fill=None, weight=400, cls='s', anchor='start', ls=0, extra=''):
    f = f' fill="{fill}"' if fill else ''
    a = f' text-anchor="{anchor}"' if anchor != 'start' else ''
    l = f' letter-spacing="{ls}"' if ls else ''
    return f'<text x="{x}" y="{y}" class="{cls}" font-size="{size}" font-weight="{weight}"{f}{a}{l} {extra}>{esc(t)}</text>'

def wrap(t, size, width, k=0.53):
    words, lines, cur = t.split(), [], ''
    for w_ in words:
        n = (cur + ' ' + w_).strip()
        if tw(n, size, k) > width and cur: lines.append(cur); cur = w_
        else: cur = n
    if cur: lines.append(cur)
    return lines

def para(x, y, t, size, width, fill=T2, lh=1.45, weight=400):
    out = ''
    for i, ln in enumerate(wrap(t, size, width)):
        out += text(x, y + i * size * lh, ln, size, fill, weight)
    return out, len(wrap(t, size, width))

STATUS = {'U': 'IN USE', 'L': 'LEARNING', 'P': 'NEXT'}

def chip(x, y, label, color, status='U', size=16, h=34):
    w = tw(label, size, 0.6) + 36
    if status == 'U':
        r = (f'<rect x="{x}" y="{y}" width="{w:.0f}" height="{h}" rx="8" fill="{color}" fill-opacity=".14" stroke="{color}" stroke-opacity=".75" stroke-width="1.3"/>'
             f'<circle cx="{x+13}" cy="{y+h/2}" r="4" fill="{color}"/>')
        tc = T1
    elif status == 'L':
        r = (f'<rect x="{x}" y="{y}" width="{w:.0f}" height="{h}" rx="8" fill="none" stroke="{color}" stroke-width="1.3"/>'
             f'<circle cx="{x+13}" cy="{y+h/2}" r="4" fill="none" stroke="{color}" stroke-width="1.6"/>'
             f'<path d="M{x+13} {y+h/2-4}a4 4 0 0 1 0 8z" fill="{color}"/>')
        tc = T2
    else:
        r = (f'<rect x="{x}" y="{y}" width="{w:.0f}" height="{h}" rx="8" fill="none" stroke="{T3}" stroke-opacity=".6" stroke-width="1.2" stroke-dasharray="4 4"/>'
             f'<circle cx="{x+13}" cy="{y+h/2}" r="4" fill="none" stroke="{T3}" stroke-width="1.3"/>')
        tc = T3
    return r + text(x + 24, y + h / 2 + size * .36, label, size, tc, 600), w

def chips(x, y, items, color, maxw, size=16, h=34, gap=8):
    out, cx, cy = '', x, y
    for label, st in items:
        w = tw(label, size, 0.6) + 36
        if cx + w > x + maxw and cx > x: cx = x; cy += h + gap
        s, w = chip(cx, cy, label, color, st, size, h)
        out += s; cx += w + gap
    return out, cy + h - y

def legend(x, y, size=14, color=OR):
    out, cx = '', x
    for st in 'ULP':
        s, w = chip(cx, y, STATUS[st], color if st != 'P' else T3, st, size, 28)
        out += s; cx += w + 10
    return out

def brackets(x, y, w, h, color, c=16, sw=2):
    return ''.join(f'<path d="M{a} {b+dy*c}V{b}H{a+dx*c}" stroke="{color}" stroke-width="{sw}" fill="none"/>'
                   for a, b, dx, dy in [(x, y, 1, 1), (x+w, y, -1, 1), (x, y+h, 1, -1), (x+w, y+h, -1, -1)])

def panel(x, y, w, h, color, rx=14, fill_op=.05):
    return (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{color}" fill-opacity="{fill_op}" stroke="{LINE2}" stroke-width="1.2"/>'
            f'<rect x="{x}" y="{y+18}" width="3" height="{h-36}" rx="1.5" fill="{color}"/>')
