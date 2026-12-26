"""Measure case layout at both device switches. Use RECORD_ONLY=1 on the historic branch."""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

base = os.environ.get("BASE", "http://127.0.0.1:3000/qisona/").rstrip("/") + "/"
record_only = os.environ.get("RECORD_ONLY") == "1"
out = Path(os.environ.get("EVIDENCE", "/tmp/devices"))
out.mkdir(parents=True, exist_ok=True)
projects = ["autoservice", "travion", "salamuri", "gratuito", "myata", "chuburu", "vardis", "ves"]
sizes = [(360,740),(390,844),(430,932),(768,1024),(1024,768),(1440,900),(1920,1080)]
rows, errors = [], []

# Measuring scrollY alone misses reflow below the switch.
measure = """async () => {
    const $ = selector => document.querySelector(selector)
    const display = $('#showcase .display')
    const context = $('#showcase .context')
    const following = context.nextElementSibling || $('#lab')
    const image = display.querySelector(display.dataset.mode === '1' ? '.phone img' : '.browser img')
    image.loading = 'eager'
    await image.decode()
    await document.fonts.ready
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    const box = el => {
        const {x,y,width,height} = el.getBoundingClientRect()
        return {x, y, pageY:y+scrollY, width, height}
    }
    const bounds = box(image)
    const ratio = image.naturalWidth/image.naturalHeight
    return {
        id:display.dataset.id, mode:display.dataset.mode,
        scrollY, display:box(display), context:box(context), modes:box($('#showcase .modes')),
        following:box(following), followingElement:following.id || following.tagName,
        end:box($('#showcase .caseNext') || $('#showcase')), lab:box($('#bench')),
        imageWidth:Math.min(bounds.width,bounds.height*ratio), imageRatio:ratio,
        intrinsic:[image.naturalWidth,image.naturalHeight]
    }
}"""

def compare(before, after):
    delta = {"scrollY":abs(before['scrollY'] - after['scrollY'])}
    for section in ("display","context","modes","following","end","lab"):
        delta[section] = max(abs(before[section][k] - v) for k,v in after[section].items())
    return delta

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM", "/usr/bin/chromium"))
    p = browser.new_page(reduced_motion="reduce")
    p.on("pageerror", lambda exc: errors.append(str(exc)))
    p.on("response", lambda r: errors.append((r.status,r.url)) if r.status >= 400 else None)
    for lang in ["ru","en","ka","tr"]:
        for width,height in sizes:
            p.set_viewport_size(dict(width=width,height=height))
            p.goto(f"{base}?lang={lang}#case-autoservice")
            p.evaluate("new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))")
            p.wait_for_selector("#showcase .display")
            assert p.evaluate("window.QS_LANG") == lang
            for i, project in enumerate(projects):
                if i:
                    p.locator("#next").evaluate("el => el.click()")
                p.locator("#showcase .modes").evaluate("el => el.scrollIntoView({block:'start',behavior:'instant'})")
                first = p.evaluate(measure)
                assert first["id"] == project and first["display"]["width"]>0, (first,project)
                states = [first]
                for n in [1-int(first["mode"]), int(first["mode"])]:
                    p.locator(f'#showcase [data-device="{n}"]').evaluate("el => el.click()")
                    state = p.evaluate(measure)
                    assert int(state["mode"])==n
                    states.append(state)
                changes = [compare(a,b) for a,b in zip(states,states[1:])]
                rows.append(dict(lang=lang,width=width,height=height,id=project,states=states,changes=changes))
                if not record_only and any(max(c.values())>.5 for c in changes):
                    errors.append((lang,width,project,changes))
                if width<=430 and any(s["mode"]=="1" and s["imageWidth"]<width*.86 for s in states):
                    errors.append((lang,width,project,"small phone image"))
                if lang=="ru" and width in [390,1440]:
                    for n in [0,1]:
                        p.locator(f'#showcase [data-device="{n}"]').evaluate("el => el.click()")
                        p.locator("#showcase .display").screenshot(path=out/f"{project}-{width}-{n}.jpg",quality=90)
            print(lang,width,len(rows),"checked",len(errors),"errors",flush=True)
    (out/"coordinates.json").write_text(json.dumps(rows,ensure_ascii=False,indent=2))
    for width,height in sizes[:3]:
        p.set_viewport_size(dict(width=width,height=height))
        p.goto(base+'?lang=ru#case-autoservice')
        for mode,selector in [(1,'.phone'),(0,'.browser')]:
            p.click(f'#showcase [data-device="{mode}"]')
            p.click('#showcase '+selector)
            p.click('#content button')
            assert p.locator("#content img").bounding_box()["width"]>width
            p.keyboard.press("Escape")
            assert not p.locator("#viewer").is_visible()
    browser.close()

summary = {width: {field: max(c[field] for row in rows if row['width']==width for c in row['changes'])
                   for field in rows[0]['changes'][0]} for width,_ in sizes}
(out/"summary.json").write_text(json.dumps(dict(samples=len(rows),max_css_px=summary,errors=errors),indent=2))
print(summary)
assert not errors,errors[:5]
