import sys
from pathlib import Path

# When the canonical GitHub branch bundle is present, build from that exact
# integrated game instead of rebuilding the older local pass sequence.
GITHUB_SOURCE = Path('Kingdoms_and_Beasts_source.html')
if GITHUB_SOURCE.exists():
    game = GITHUB_SOURCE.read_text(encoding='utf-8')
    # The custom people sprites carry their own outfit art, but hide the actual
    # equipped gear layer. Keep the sprite and show the existing gear renderer.
    for name, old, new in (
        ('front gear',
         '{const f=drawGearFront;drawGearFront=function(){if(own)return;return f.apply(this,arguments);};}',
         '{const f=drawGearFront;drawGearFront=function(){return f.apply(this,arguments);};}'),
        ('gear details',
         '{const f=drawEquipmentDetails;drawEquipmentDetails=function(){if(own)return;return f.apply(this,arguments);};}',
         '{const f=drawEquipmentDetails;drawEquipmentDetails=function(){return f.apply(this,arguments);};}'),
    ):
        count = game.count(old)
        if count and count != 3:
            raise SystemExit(f'Expected 3 custom-sprite {name} hooks, found {count}')
        game = game.replace(old, new)
    icon_pass = Path('final_aa.js')
    if icon_pass.exists() and 'KB PASS AA: credited fantasy pixel UI icons' not in game:
        game = game.rstrip() + '\n<script>\n' + icon_pass.read_text(encoding='utf-8') + '\n</script>\n'
    gear_pass = Path('final_ab.js')
    if gear_pass.exists() and 'KB PASS AB: gear icons + visible equipped gear' not in game:
        game = game.rstrip() + '\n<script>\n' + gear_pass.read_text(encoding='utf-8') + '\n</script>\n'
    realm_pass = Path('final_ac.js')
    if realm_pass.exists() and 'KB PASS AC: connected realm stewardship' not in game:
        game = game.rstrip() + '\n<script>\n' + realm_pass.read_text(encoding='utf-8') + '\n</script>\n'
    campaign_pass = Path('final_ad.js')
    if campaign_pass.exists() and 'KB PASS AD: war economy and peace recovery' not in game:
        game = game.rstrip() + '\n<script>\n' + campaign_pass.read_text(encoding='utf-8') + '\n</script>\n'
    impact_pass = Path('final_ae.js')
    if impact_pass.exists() and 'KB PASS AE: impact animation and world-action feedback' not in game:
        game = game.rstrip() + '\n<script>\n' + impact_pass.read_text(encoding='utf-8') + '\n</script>\n'
    people_animation = Path('final_af.js')
    if people_animation.exists() and 'KB PASS AF: native-facing character motion, walk pacing, and idle breathing' not in game:
        game = game.rstrip() + '\n<script>\n' + people_animation.read_text(encoding='utf-8') + '\n</script>\n'
    housing_pass = Path('final_ag.js')
    if housing_pass.exists() and 'KB PASS AG: settlement-aware housing demand and house placement' not in game:
        game = game.rstrip() + '\n<script>\n' + housing_pass.read_text(encoding='utf-8') + '\n</script>\n'
    for output in ('build.html', 'index.html', 'Kingdoms_and_Beasts.html'):
        Path(output).write_text(game, encoding='utf-8')
    print(f'Built the selected GitHub game from {GITHUB_SOURCE} ({len(game)} characters)')
    raise SystemExit(0)

s=open('new.html').read()
H0="const hash=i=>((i*2654435761)>>>0);"
assert H0 in s
s=s.replace(H0,"const hash=i=>{let h=(i^0x9e3779b9)>>>0;h=Math.imul(h^(h>>>16),0x85ebca6b)>>>0;h=Math.imul(h^(h>>>13),0xc2b2ae35)>>>0;return (h^(h>>>16))>>>0;};")
# eaten-fix: a legend breaks free, so don't flash "eaten" first
E0="addFx({type:'dmg',x:t.x,y:t.y,v:'eaten',big:1,life:50});"
assert E0 in s
s=s.replace(E0,"if(!t.legend)"+E0)
# WorldBox-style time controls: 1x, 2x, 3x, and 5x.
S0="const SPEEDS=[0,1,3,10,30,60];"
assert S0 in s
s=s.replace(S0,"const SPEEDS=[0,1,2,3,5];")
K0="if(ev.key>='0'&&ev.key<='5')setSpeed(+ev.key);"
assert K0 in s
s=s.replace(K0,"if(ev.key==='0')setSpeed(0);else if(ev.key>='1'&&ev.key<='4')setSpeed(+ev.key);else if(ev.key==='5')setSpeed(4);")
C0="const n=lastSpeed>=5?1:lastSpeed+1;setSpeed(n);"
assert C0 in s
s=s.replace(C0,"const n=lastSpeed>=4?1:lastSpeed+1;setSpeed(n);")
W0="if(ev.altKey&&!ev.ctrlKey){brush=clamp(brush+(ev.deltaY<0?1:-1),0,6);$('bv').textContent=brush;return;}const t=screenTile(ev.clientX,ev.clientY);"
assert W0 in s
s=s.replace(W0,"if(ev.altKey&&!ev.ctrlKey){brush=clamp(brush+(ev.deltaY<0?1:-1),0,6);$('bv').textContent=brush;return;}if(ev.ctrlKey){const next=clamp((speedIdx?speedIdx:lastSpeed)+(ev.deltaY<0?1:-1),0,4);setSpeed(next);return;}const t=screenTile(ev.clientX,ev.clientY);")
W1="if(ev.ctrlKey&&Math.abs(ev.deltaY)<40){zoomTo(base*Math.exp(-ev.deltaY*0.02),t.sx,t.sy,t.x,t.y);return;}"
assert W1 in s
s=s.replace(W1,"")
T0="Click to cycle 1× → 60× (keys 1–5)"
assert T0 in s
s=s.replace(T0,"Click to cycle 1× → 2× → 3× → 5× (keys 1–4; 5 selects max)")
B0="<small id=\"spx\">×3</small>"
assert B0 in s
s=s.replace(B0,"<small id=\"spx\">×2</small>")
H1="0–5 set the speed, Ctrl + wheel changes speed."
assert H1 in s
s=s.replace(H1,"0 pauses; 1–4 select 1×, 2×, 3×, 5× (5 also selects max); Ctrl + wheel changes speed.")
passes=sys.argv[1:]
if 'final_p.js' not in passes:
    passes.append('final_p.js')
if 'final_q.js' not in passes:
    passes.append('final_q.js')
if 'final_r.js' not in passes:
    passes.append('final_r.js')
if 'final_s.js' not in passes:
    passes.append('final_s.js')
if 'final_t.js' not in passes:
    passes.append('final_t.js')
PWA_HEAD='''<link rel="manifest" href="./manifest.webmanifest">
<link rel="icon" type="image/png" sizes="192x192" href="./icons/icon-192.png">
<link rel="apple-touch-icon" href="./icons/icon-192.png">
<meta name="theme-color" content="#171a26">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Kingdoms & Beasts">'''
assert '</head>' in s
s=s.replace('</head>',PWA_HEAD+'\n</head>',1)
for f in passes:
    s=s.rstrip()+'\n<script>\n'+open(f).read()+'\n</script>\n'
if Path('final_ad.js').exists() and 'KB PASS AD: war economy and peace recovery' not in s:
    s=s.rstrip()+'\n<script>\n'+Path('final_ad.js').read_text(encoding='utf-8')+'\n</script>\n'
if Path('final_ae.js').exists() and 'KB PASS AE: impact animation and world-action feedback' not in s:
    s=s.rstrip()+'\n<script>\n'+Path('final_ae.js').read_text(encoding='utf-8')+'\n</script>\n'
if Path('final_af.js').exists() and 'KB PASS AF: native-facing character motion, walk pacing, and idle breathing' not in s:
    s=s.rstrip()+'\n<script>\n'+Path('final_af.js').read_text(encoding='utf-8')+'\n</script>\n'
if Path('final_ag.js').exists() and 'KB PASS AG: settlement-aware housing demand and house placement' not in s:
    s=s.rstrip()+'\n<script>\n'+Path('final_ag.js').read_text(encoding='utf-8')+'\n</script>\n'
open('build.html','w').write(s)
print(len(s))

