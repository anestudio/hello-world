"""Shapes the names in config.json and writes them as outlines (no font needed to open the logo)."""
import json, io, pathlib, uharfbuzz as hb
from fontTools.ttLib import TTFont
R = pathlib.Path(__file__).resolve().parent.parent
cfg = json.loads((R/'config.json').read_text())
def outline(text, sub, rtl):
    f = TTFont(R/f'fonts/reem-kufi-{sub}-700-normal.woff'); f.flavor = None
    b = io.BytesIO(); f.save(b)
    font = hb.Font(hb.Face(b.getvalue())); buf = hb.Buffer(); buf.add_str(text)
    buf.guess_segment_properties(); hb.shape(font, buf)
    if any(i.codepoint == 0 for i in buf.glyph_infos): raise SystemExit(f'Missing glyph in: {text}')
    x = 0; d = []; xs = []; ys = []
    for i, p in zip(buf.glyph_infos, buf.glyph_positions):
        ox, oy = x + p.x_offset, p.y_offset
        def pt(a, b):
            xs.append(a+ox); ys.append(-(b+oy)); return f'{a+ox:g},{-(b+oy):g}'
        pen = hb.DrawFuncs()
        pen.set_move_to_func(lambda a,b,c: d.append('M'+pt(a,b)))
        pen.set_line_to_func(lambda a,b,c: d.append('L'+pt(a,b)))
        pen.set_quadratic_to_func(lambda a,b,e,g,c: d.append('Q'+pt(a,b)+' '+pt(e,g)))
        pen.set_cubic_to_func(lambda a,b,e,g,h,k,c: d.append('C'+pt(a,b)+' '+pt(e,g)+' '+pt(h,k)))
        pen.set_close_path_func(lambda c: d.append('Z'))
        font.draw_glyph(i.codepoint, pen); x += p.x_advance
    return dict(d=''.join(d), x=min(xs), y=min(ys), w=max(xs)-min(xs), h=max(ys)-min(ys))
out = dict(ar=outline(cfg['name_ar'],'arabic',1), desc=outline(cfg['desc_ar'],'arabic',1), fr=outline(cfg['name_fr'],'latin',0))
(R/'src/wordmark.json').write_text(json.dumps(out))
