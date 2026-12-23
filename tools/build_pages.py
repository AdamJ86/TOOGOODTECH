"""Build the live pages from the .dc.html sources.

    python tools/build_pages.py

Run it after editing any *.dc.html file, assets/css/site.css or
assets/js/motion.js. Each live page is self-contained apart from images,
video and the web font. refresh-youtube-data.ps1 keeps the embedded channel
data current and does not need this script.
"""
import base64, gzip, json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PAGES = {
    "index.html": ("Home.dc.html", "home"),
    "reviews.html": ("Reviews.dc.html", "reviews"),
    "partnerships.html": ("Partnerships.dc.html", "partnerships"),
    "media-kit.html": ("MediaKit.dc.html", "mediakit"),
    "mediakit.html": ("MediaKit.dc.html", "mediakit"),
    "about.html": ("About.dc.html", "about"),
    "contact.html": ("Contact.dc.html", "contact"),
}
LINKS = {src: ("./" if out == "index.html" else out) for out, (src, _) in PAGES.items() if out != "mediakit.html"}
LOCAL = {"motionJs": "assets/js/motion.js", "siteDataJs": "assets/js/site-data.js", "channelData": "channel-data.json"}


def read(name):
    return (ROOT / name).read_bytes().decode("utf-8")


def block(html, kind):
    return re.search(r'(<script type="__bundler/' + kind + r'">)(.*?)(</script>)', html, re.S)


def dump(value):
    return json.dumps(value, ensure_ascii=False).replace("</", "<\\/")


def fragment(name):
    """The markup of a shared component, without its helmet or script."""
    body = re.search(r"</helmet>(.*?)</x-dc>", read(name), re.S)[1]
    return body.strip()


def template(source, active, support):
    s = read(source).replace("\r\n", "\n")
    nav = fragment("Nav.dc.html").replace("\r\n", "\n")
    nav = nav.replace(f'data-page="{active}"', f'data-page="{active}" aria-current="page"')
    s = re.sub(r'<dc-import name="Nav".*?</dc-import>', lambda m: nav, s)
    s = re.sub(r'<dc-import name="Footer".*?</dc-import>', lambda m: fragment("Footer.dc.html").replace("\r\n", "\n"), s)
    for src, out in LINKS.items():
        s = s.replace(f'href="{src}"', f'href="{out}"')
    s = s.replace("onClick=", "sc-camel-on-click=").replace("onSubmit=", "sc-camel-on-submit=")
    s = s.replace('src="./support.js"', f'src="{support}"')
    css = read("assets/css/site.css").replace("\r\n", "\n")
    s = re.sub(r'<link href="\./assets/css/site\.css"[^>]*>\n?', "", s)
    s = s.replace("</head>", f"<style>\n{css}</style>\n</head>", 1)
    assert "dc-import" not in s and ".dc.html" not in s, f"unresolved reference in {source}"
    return s


def shell_head(source):
    """Title, share tags and font for crawlers and for the first paint."""
    helmet = re.search(r"<helmet>(.*?)</helmet>", read(source), re.S)[1].replace("\r\n", "\n")
    helmet = re.sub(r'<link href="\./assets/css/site\.css"[^>]*>\n?', "", helmet).strip()
    desc = re.search(r'name="description" content="([^"]*)"', helmet)[1]
    return f"""<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
{helmet}
<style>html,body{{margin:0;background:#000}}#__bundler_loading{{display:none}}</style>
<noscript><p style="font:18px/1.6 system-ui,sans-serif;color:#fff;max-width:40em;margin:15vh auto;padding:0 24px">{desc}<br><br>This page needs JavaScript. You can also email partnerships@toogoodtech.com or watch at youtube.com/@toogoodtech.</p></noscript>
</head>"""


def build(out, source, active):
    path = ROOT / out
    html = path.read_bytes().decode("utf-8")
    manifest = json.loads(block(html, "manifest")[2])
    ext = json.loads(block(html, "ext_resources")[2])
    old = json.loads(block(html, "template")[2])
    support = re.search(r'<script src="([0-9a-f-]{36})"', old)[1]

    ids = {e["id"]: e["uuid"] for e in ext}
    keep = {support, *ids.values()}
    manifest = {k: v for k, v in manifest.items() if k in keep}
    for name, file in LOCAL.items():
        raw = (ROOT / file).read_bytes()
        manifest[ids[name]].update(compressed=True, data=base64.b64encode(gzip.compress(raw, mtime=0)).decode())

    tpl = template(source, active, support)
    for kind, value in (("manifest", json.dumps(manifest, separators=(",", ":"))), ("template", dump(tpl))):
        m = block(html, kind)
        html = html[: m.start(2)] + value + html[m.end(2):]
    head_end = html.index("</head>") + len("</head>")
    html = html[: html.index("<html")] + '<html lang="en">\n' + shell_head(source) + html[head_end:]
    html = re.sub(r'<div id="__bundler_thumbnail">.*?</svg>\s*</div>\s*', "", html, flags=re.S)
    path.write_bytes(html.encode("utf-8"))
    print(f"{out:20} {len(html.encode()) // 1024:>5} KB")


if __name__ == "__main__":
    for out, (source, active) in PAGES.items():
        build(out, source, active)
