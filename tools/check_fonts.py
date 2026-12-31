"""Checks finished font files: python3 tools/check_fonts.py <folder>. Needs: fonttools brotli opentype-sanitizer uharfbuzz"""
import sys,glob,os
from multiprocessing import Pool
def one(p):
    import ots,uharfbuzz as hb
    from fontTools.ttLib import TTFont
    from fontTools.pens.recordingPen import DecomposingRecordingPen
    bad=[]
    r=ots.sanitize(p,capture_output=True)
    if r.returncode: bad.append('ots: '+(r.stderr or b'').decode()[:300])
    f=TTFont(p)
    for t in f.keys():
        if t!='GlyphOrder':
            try: f[t]
            except Exception as e: bad.append(f'{t}: {e}')
    gs=f.getGlyphSet();cm=f.getBestCmap()
    for g in f.getGlyphOrder():
        try: gs[g].draw(DecomposingRecordingPen(gs))
        except Exception as e: bad.append(f'{g}: {e}')
    need=set(range(0x20,0x7F))|set(range(0x5D0,0x5EB))|{0x20AA,0x5BE,0x5F3,0x5F4,0x2013,0x201C,0x201D}|set(range(0x5B0,0x5BD))
    miss=need-set(cm)
    if miss: bad.append('missing '+' '.join(hex(x) for x in sorted(miss)))
    if not p.endswith('woff2'):
        face=hb.Face(hb.Blob.from_file_path(p));font=hb.Font(face)
        def shape(t):
            b=hb.Buffer();b.add_str(t);b.guess_segment_properties();hb.shape(font,b);return b
        b=shape('בָּ')
        if len(b.glyph_infos)!=2: bad.append('inner dot did not join: %d'%len(b.glyph_infos))
        m=[q for q in b.glyph_positions if q.x_advance==0]
        if not m or (m[0].x_offset==0 and m[0].y_offset==0): bad.append('vowel point is not placed')
        if any(i.codepoint==0 for i in shape('שָׁלוֹם 24 ₪ Hello!').glyph_infos): bad.append('empty glyph in text')
    return os.path.basename(p),bad
if __name__=='__main__':
    ps=sorted(sum((glob.glob(sys.argv[1]+'/**/*.'+e,recursive=True) for e in('ttf','otf','woff2')),[]))
    with Pool() as pool: res=pool.map(one,ps)
    for p,b in res:
        for x in b: print(p,x)
    print(len(ps),'files',sum(1 for _,b in res if b),'with problems');sys.exit(any(b for _,b in res) or not ps)
