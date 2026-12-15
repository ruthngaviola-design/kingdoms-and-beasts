import sys

DEFAULT_PASSES = [f"final_{letter}.js" for letter in "abcdefghijklmn"] + ["final_o.js"]
s = open("new.html", encoding="utf-8").read()
H0 = "const hash=i=>((i*2654435761)>>>0);"
assert H0 in s
s = s.replace(H0, "const hash=i=>{let h=(i^0x9e3779b9)>>>0;h=Math.imul(h^(h>>>16),0x85ebca6b)>>>0;h=Math.imul(h^(h>>>13),0xc2b2ae35)>>>0;return (h^(h>>>16))>>>0;};")
E0 = "addFx({type:'dmg',x:t.x,y:t.y,v:'eaten',big:1,life:50});"
assert E0 in s
s = s.replace(E0, "if(!t.legend)" + E0)
passes = sys.argv[1:] or DEFAULT_PASSES
if "final_o.js" not in passes:
    passes.append("final_o.js")
for filename in passes:
    with open(filename, encoding="utf-8") as feature:
        s = s.rstrip() + "\n<script>\n" + feature.read() + "\n</script>\n"
with open("build.html", "w", encoding="utf-8") as output:
    output.write(s)
print(len(s))
