"""Frame and navigation checks, with and without hardware rendering."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

out = Path(os.environ.get("EVIDENCE", "/tmp/district"))
out.mkdir(exist_ok=True, parents=True)
base = os.environ.get("BASE", "http://127.0.0.1:3000/qisona/")
errors = []

def capture(browser, w, h, static):
    page = browser.new_page(viewport={"width": w, "height": h},
                            reduced_motion="reduce" if static else "no-preference",
                            has_touch=w < 768)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.goto(base + "?lang=ru")
    for step in ([100] if static or w not in (390,1440) else [0, 25, 50, 75, 100]):
        page.evaluate("""async percent=>{
          await document.fonts.ready;
          const plate=document.querySelector('.plate')
          const top=scrollY+plate.getBoundingClientRect().top-document.querySelector("header").offsetHeight;
          scrollTo({top:Math.ceil(top-(1-percent/100)*innerHeight*.72),behavior:'instant'});
          await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
        }""", step)
        if not static:
            page.wait_for_selector("#render.ready canvas", timeout=60000)
        page.wait_for_timeout(500)
        file = f"{w}-{'still' if static else 'webgl'}-{step}.png"
        assert page.locator("#render.ready canvas").count() == int(not static)
        page.locator('.plate').screenshot(path=out / file, timeout=60000) if step == 100 else page.screenshot(path=out / file, timeout=60000)
        pins = page.evaluate("""()=>[...document.querySelectorAll('#pins a')].map(a=>{
          const r=a.getBoundingClientRect(),x=r.left+22,y=r.top+22;
          return [a.title,Math.round(x),Math.round(y),document.elementFromPoint(x,y)===a];
        })""")
        print(file,pins,flush=True)
        assert len(pins) == 8 and (step < 100 or all(row[3] for row in pins))
    if not static:
        if w < 768:
            session = page.context.new_cdp_session(page)
            for event, pos in [("touchStart", .47),("touchMove", .55),("touchMove", .65),("touchEnd", None)]:
                points = [{"x": w * pos, "y": h * .5}] if pos else []
                session.send("Input.dispatchTouchEvent", {"type": event, "touchPoints": points})
        else:
            page.mouse.move(w * .47, h * .5)
            page.mouse.down()
            page.mouse.move(w * .65, h * .5, steps=3)
            page.mouse.up()
        page.wait_for_timeout(400)
        after = page.locator("#pins a").first.bounding_box()
        assert abs(after["x"]+22-pins[0][1]) > 1
    page.locator('#pins a').last.click(timeout=60000)
    page.wait_for_function("location.hash === '#case-ves'", timeout=25000)
    page.close()

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path="/usr/bin/chromium",
                           args=["--no-sandbox","--enable-unsafe-swiftshader","--use-angle=swiftshader"])
    for still in [True,False]:
        for w,h in [(360,740),(390,844),(430,932),(768,1024),(1024,768),(1440,900),(1920,1080)]:
            capture(b,w,h,still)
    b.close()
assert not errors, errors
