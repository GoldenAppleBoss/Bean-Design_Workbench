from pathlib import Path
import sys, base64, gzip, json

p = Path(sys.argv[1])


def write(f, s):
    f.write_text(s, encoding="utf8", newline="\n")


def common(s):
    return (
        s.replace("3477", "3474")
        .replace("3,477", "3,474")
        .replace("3841 parts", "3474 parts")
        .replace("3,841", "3,474")
        .replace("27open", "27citrus")
    )


def patch(s):
    a = "E.Bridge1=E.Bridge2=E.Relay=drive/.460"
    b = "E.Bridge2=E.Return;E.Roll0=s;E.Roll1=s*32/18;E.Bridge1=E.Relay=-E.Roll1;E.GearA=E.Tray;E.GearB=-E.Tray"
    return (
        common(s)
        .replace(a, b)
        .replace("(Math.PI / 2 + Math.atan(.625)-.08)", "2.29")
        .replace("2.0494", "2.29")
        .replace("key==='Roll2'?1:1.125", "key==='Roll1'?.625:1")
        .replace(
            "row[2]==='Roll2'?.5:9.5",
            "row[2]==='Roll2'?.5:row[2]==='Roll1'?11.99625:12.1919",
        )
        .replace("row[2]!=='Roll2'?1.125", "row[2]!=='Roll2'?(row[2]==='Roll1'?.625:1)")
    )


page = (p / "src/crystal/Onyx-27.html").read_text(encoding="utf8")
s = patch(
    gzip.decompress(
        base64.b64decode(page.split('id="asset-play">')[1].split("<")[0])
    ).decode()
)
a = s.index("const shoulder=-.309-1.631*blend")
b = s.index("for(const [j,row] of this.internal.rows.entries()", a)
s = (
    s[:a]
    + """const theta=-(this.pose.tray==null?2.29*blend('deploy'):blend('tray'))
const links=globalThis.onyxData.links
const hubs=['Roll0','Roll1','Roll2'].map((key,j)=>{
 const [x,,z]=links[key].center,[cx,,cz]=links.Tray.center
 return j===2?[x,z]:[cx+(x-cx)*ci(theta)+(z-cz)*vC(theta),cz+(z-cz)*ci(theta)-(x-cx)*vC(theta)]
})
"""
    + s[b:]
)
s = (
    s.replace("j===2?.5:9.5", "j===2?.5:j===1?11.99625:12.1919")
    .replace("j===2?1:1.125", "j===1?.625:1")
    .replace(
        "r=We(0,blend('spin'),I.a)",
        "r=We(0,blend('spin')*(j===1?32/18:1)+(j===2?0:theta),I.a)",
    )
)
f = p / "src/crystal/Onyx-27.html"
page = f.read_text(encoding="utf8")
tag = 'id="asset-play">'
i = page.index(tag) + len(tag)
write(
    f,
    page[:i]
    + base64.b64encode(gzip.compress(s.encode(), mtime=0)).decode()
    + page[page.index("<", i) :],
)
