import csv, json, sys, os
from PIL import Image
src, tpl, out, imgsrc, imgout = sys.argv[1:6]
inline = len(sys.argv) > 6 and sys.argv[6] == 'inline'
import base64
rows = list(csv.DictReader(open(src, encoding='utf-8-sig')))
models = {}
for x in rows:
    m = models.setdefault(x['model_slug'], {'b': x['brand'], 'm': x['model'], 's': x['model_slug'], 'y': int(x['release_year']), 'f': x['form_factor'], 'c': []})
    m['c'].append({'n': x['color'], 's': x['sku_slug'], 'o': x['online_only'] == 'True', 'v': x['vn_available'] == 'True', 'note': x['note_vi']})
os.makedirs(imgout, exist_ok=True)
IMG = {}
import hashlib
from PIL import ImageFilter, ImageOps
OUT = {}
def outline(im, key, dpi):
    # mirrored silhouette of the photo: white fill + dark edge line (~0.3 mm), transparent outside
    a = ImageOps.mirror(im.convert('RGBA').split()[-1])
    hsh = hashlib.md5(a.tobytes() + b"w5p").hexdigest()[:10]
    if hsh in OUT: return OUT[hsh]
    k = max(1, round(0.5 / 25.4 * dpi))
    pad = Image.new('L', (a.width + 2 * k + 2, a.height + 2 * k + 2), 0); pad.paste(a, (k + 1, k + 1))
    inner = pad.filter(ImageFilter.MinFilter(2 * k + 1)).crop((k + 1, k + 1, k + 1 + a.width, k + 1 + a.height))
    o = Image.new('RGBA', a.size, (0, 0, 0, 0)); o.putalpha(a)
    w = Image.new('RGBA', a.size, (255, 255, 255, 0)); w.putalpha(inner)
    o = Image.alpha_composite(o, w)
    name = 'o-' + hsh + '.webp'
    o.save(os.path.join(imgout, name), 'WEBP', lossless=True, method=6)
    OUT[hsh] = ('data:image/webp;base64,' + base64.b64encode(open(os.path.join(imgout, name),'rb').read()).decode()) if inline else 'img/' + name
    return OUT[hsh]
low = lambda s: s.strip().lower()
for m in models.values():
    d = os.path.join(imgsrc, m['b'], m['m'])
    if not os.path.isdir(d): continue
    for f in sorted(os.listdir(d)):
        stem, ext = os.path.splitext(f)
        if ext.lower() not in ('.png', '.jpg', '.jpeg', '.webp'): continue
        key = m['s'] if low(stem) == 'chung' else next((c['s'] for c in m['c'] if low(c['n']) == low(stem)), None)
        if not key: print('SKIP (no matching color):', m['m'], f); continue
        im = Image.open(os.path.join(d, f))
        dpi = (im.info.get('dpi') or (300, 300))[0] or 300
        if dpi < 50: dpi = 300
        w, h = round(im.width / dpi * 25.4, 2), round(im.height / dpi * 25.4, 2)
        name = key + '.webp'
        im.convert('RGBA').save(os.path.join(imgout, name), 'WEBP', quality=88, method=6)
        IMG[key] = [('data:image/webp;base64,' + base64.b64encode(open(os.path.join(imgout, name),'rb').read()).decode()) if inline else 'img/' + name, w, h, outline(im, key, dpi)]
data = json.dumps(list(models.values()), ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
s = open(tpl, encoding='utf-8').read().replace('__DATA__', data).replace('__IMG__', json.dumps(IMG)).replace('__SDI__', open(os.path.join(os.path.dirname(os.path.abspath(tpl)),'sd_info.json'),encoding='utf-8').read().replace('</','<\\/')).replace('__SDC__', open(os.path.join(os.path.dirname(os.path.abspath(tpl)),'sd_colors.json'),encoding='utf-8').read().replace('</','<\\/'))
open(out, 'w', encoding='utf-8').write(s)
print(len(models), len(rows), 'images:', IMG)
