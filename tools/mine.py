"""Is a downloaded zip really the edited font? python3 tools/mine.py <edited zip> <original zip> <English name> <Hebrew name> <owner> <brand> <weights>"""
import sys,io,zipfile
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import RecordingPen
a,b,en,he,own,brand,n=sys.argv[1:8]
def load(p):
    z=zipfile.ZipFile(p);o={}
    for k in z.namelist():
        if k.endswith('.ttf'):f=TTFont(io.BytesIO(z.read(k)));o[f['OS/2'].usWeightClass]=(k,f)
    return o
def ink(f,c):p=RecordingPen();f.getGlyphSet()[f.getBestCmap()[ord(c)]].draw(p);return p.value
A,B=load(a),load(b);bad=[]
if len(A)!=int(n) or set(A)!=set(B):bad.append(f'weights {sorted(A)} and {sorted(B)}')
for w,(k,f) in A.items():
    g=B[w][1];same=[c for c in 'אבגדהחטכלמםסעפצקרשתABRSabegos023589' if ink(f,c)==ink(g,c)]
    if same:bad.append(f'{w}: unchanged {"".join(same)}')
    N=f['name'];fam=N.getDebugName(16) or N.getDebugName(1)
    if fam!=en:bad.append(f'{w}: name {fam}')
    if not any(r.platformID==3 and r.langID==1037 and r.toUnicode().startswith(he) for r in N.names):bad.append(f'{w}: no Hebrew name')
    if own not in (N.getDebugName(0) or '') or own not in (N.getDebugName(13) or '') or N.getDebugName(9)!=own or N.getDebugName(8)!=brand:bad.append(f'{w}: owner {N.getDebugName(0)}')
    if en in (g['name'].getDebugName(4) or ''):bad.append('the original carries the new name')
inks=[len(str(ink(f,'ש'))) and ink(f,'ש') for _,f in A.values()]
if any(inks[i]==inks[j] for i in range(len(inks)) for j in range(i)):bad.append('two weights are the same drawing')
print('\n'.join(bad) or f'{len(A)} weights, all edited, named {en}, signed');sys.exit(1 if bad else 0)
