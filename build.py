import sys
s=open('new.html').read()
H0="const hash=i=>((i*2654435761)>>>0);"
assert H0 in s
s=s.replace(H0,"const hash=i=>{let h=(i^0x9e3779b9)>>>0;h=Math.imul(h^(h>>>16),0x85ebca6b)>>>0;h=Math.imul(h^(h>>>13),0xc2b2ae35)>>>0;return (h^(h>>>16))>>>0;};")
# eaten-fix: a legend breaks free, so don't flash "eaten" first
E0="addFx({type:'dmg',x:t.x,y:t.y,v:'eaten',big:1,life:50});"
assert E0 in s
s=s.replace(E0,"if(!t.legend)"+E0)
for f in sys.argv[1:]:
    s=s.rstrip()+'\n<script>\n'+open(f).read()+'\n</script>\n'
if 'KB PASS AC: connected realm stewardship' not in s and Path('final_ac.js').exists():
    s=s.rstrip()+'\n<script>\n'+Path('final_ac.js').read_text(encoding='utf-8')+'\n</script>\n'
if 'KB PASS AD: war economy and peace recovery' not in s:
    s=s.rstrip()+'\n<script>\n'+open('final_ad.js').read()+'\n</script>\n'
if 'KB PASS AE: impact animation and world-action feedback' not in s and Path('final_ae.js').exists():
    s=s.rstrip()+'\n<script>\n'+Path('final_ae.js').read_text(encoding='utf-8')+'\n</script>\n'
open('build.html','w').write(s)
print(len(s))
