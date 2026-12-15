"""Build a single offline storybook viewer with Python 3.9+ and no pip packages."""
import argparse
import base64
import json
import math
import posixpath
import re
import shutil
from pathlib import Path

ASSETS = Path(__file__).resolve().parent.parent / "assets"
RANGES = {
    "tilt": (-25, 25), "headScale": (.90, 1.14), "faceWidth": (.84, 1.14),
    "muzzleLength": (.40, 1.23), "eyeSize": (.85, 1.24), "earScale": (.66, 1.30),
    "crestHeight": (.12, 1.22), "bodyWidth": (.76, 1.24), "tailLength": (.60, 1.24),
    "leftSockHeight": (.75,1.9), "rightSockHeight": (.75,1.9)
}

def require(ok, message):
    if not ok:
        raise ValueError(message)

def number(n):
    return type(n) in (float, int) and math.isfinite(n)

def color(v):
    return isinstance(v, str) and re.fullmatch(r"#[a-fA-F0-9]{6}", v)

def vector(v, length):
    return type(v) is list and len(v) == length and all(number(n) for n in v)

def check(p):
    example = json.loads((ASSETS / "example.json").read_text(encoding="utf8"))
    require(type(p) is dict and set(p) == set(example), "Use the exact fields in assets/example.json")
    require(type(p['name']) is str and 1 <= len(p['name'].strip()) <= 64, "Invalid name")
    for k in ('leftEar', 'rightEar'):
        require(p[k] in ('prick', 'drop'), k + " must be prick or drop")
    for k, (a,b) in RANGES.items():
        require(number(p[k]) and a <= p[k] <= b, f"{k} outside [{a}, {b}]")
    palette = p['palette']
    require(type(palette) is dict and set(palette) == set(example["palette"]), "Check palette fields")
    for k,v in palette.items():
        require((k == 'collar' and v is None) or color(v), "Invalid color for " + k)
    require(type(p['marks']) is list, "marks must be a list")
    for m in p['marks']:
        require(type(m) is dict and set(m) == {'region','center','radius','color'}, "Invalid mark fields")
        require(m['region'] in ('head','body') and color(m['color']), "Invalid mark region or color")
        require(vector(m['center'],3) and vector(m['radius'],3) and min(m['radius'])>0,"Invalid mark shape")
    require(type(p['artBoxes']) is dict and set(p['artBoxes']) == {'body','face'}, "Invalid artBoxes")
    for k,v in p['artBoxes'].items():
        require(vector(v,4), k+" needs [x,y,w,h]")
        x,y,w,h = v
        require(min(x,y)>=0 and min(w,h)>0 and x+w<=1.000001 and y+h<=1.000001, k+" outside illustration")

def uri(mime, content):
    return "data:" + mime + ";base64," + base64.b64encode(content).decode("ascii")

def modules(root):
    # Read only transitive, local module imports. Never include the working directory.
    out = {}
    def visit(path):
        key = "three" if path == "vendor/three.js" else "pet/" + path
        if key in out:
            return key
        target = (root/path).resolve()
        require(root in target.parents and target.suffix == ".js", "Invalid module "+path)
        out[key] = None
        js = target.read_text(encoding="utf8")
        def replace(m):
            spec = m[2]
            require(spec == "three" or spec.startswith("./") or spec.startswith("../"), "Unexpected import "+spec)
            dest = "vendor/three.js" if spec == "three" else posixpath.normpath(posixpath.join(posixpath.dirname(path),spec))
            return m[1]+json.dumps(visit(dest))
        if key != "three":
            js = re.sub(r"""(?m)^([ \t]*import[^\n;]*?\bfrom\s*)['"]([^'"\n]+)['"]""",replace,js)
        out[key] = uri("text/javascript", js.encode("utf8"))
        return key
    visit("view.js")
    return json.dumps({"imports":out},separators=(",",":"))

def render(args):
    if args.init:
        require(not any([args.demo,args.out,args.profile,args.art,args.studio]), "--init takes only a new folder")
        args.init.mkdir(parents=True,exist_ok=False)
        shutil.copytree(ASSETS/'studio',args.init/'studio')
        shutil.copyfile(ASSETS/'example.json',args.init/'profile.json')
        print(args.init.resolve())
        return
    require(args.out and args.out.suffix.lower()=='.html',"Pass --out file.html")
    if args.demo:
        require(not (args.art or args.profile or args.studio),"Use --demo alone with --out")
        args.art, args.profile = ASSETS/"example.png", ASSETS/"example.json"
    require(args.profile and args.art,"Pass --profile and --art with a finished illustration, or --demo")
    root = (args.studio or ASSETS/"studio").resolve()
    p = json.loads(args.profile.read_text(encoding='utf-8-sig'))
    check(p)
    image = args.art.read_bytes()
    if image.startswith(b'\x89PNG\r\n\x1a\n'):
        kind = "png"
    elif image.startswith(b'\xff\xd8\xff'):
        kind = "jpeg"
    elif image.startswith(b'RIFF') and image[8:12]==b'WEBP':
        kind = "webp"
    else:
        raise ValueError("Use a PNG, JPEG or WebP illustration")
    template = (root/"page.html").read_text(encoding="utf8")
    license_text = (root/"vendor/THREE-LICENSE.txt").read_text(encoding="utf8")
    require(all(template.count(t)==1 for t in ("@@MAP@@","@@ART@@","@@PROFILE@@")), "Invalid template")
    data = json.dumps(p, ensure_ascii=False, allow_nan=False).replace("<","\\u003c")
    html = template.replace("@@MAP@@",modules(root)).replace("@@ART@@",uri("image/"+kind,image)).replace("@@PROFILE@@",data)
    html += "\n<!-- Three.js r186\n"+license_text.replace("--","- -")+"\n-->\n"
    args.out.parent.mkdir(parents=True,exist_ok=True)
    with args.out.open("x",encoding="utf8",newline="\n") as f:
        f.write(html)
    print(args.out.resolve())

if __name__ == "__main__":
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--demo",action="store_true",help="Use only the included fictional character")
    for flag in ("init","profile","art","studio","out"):
        cli.add_argument("--"+flag,type=Path)
    try:
        render(cli.parse_args())
    except (OSError,ValueError) as exc:
        cli.error(str(exc))
