"""Case and Lab regression checks on a local /qisona/ server. No test orders are submitted."""
import os
from playwright.sync_api import sync_playwright

base = os.environ.get("BASE", "http://127.0.0.1:3000/qisona/").rstrip("/") + "/"
ids = ["autoservice", "travion", "salamuri", "gratuito", "myata", "chuburu", "vardis", "ves"]

# Exercise both modes and the project-specific second screens. Read layout in
# page space so this catches accidental CSS stage clipping, even with no WebGL.
checks = r"""ids => {
    const $ = s => document.querySelector(s)
    const issues = []
    for (const id of ids) {
      $('#row-' + id).click()
      $('#showcase details').open = $('#moreShots').open = true
      for (const target of ['#works','#lab']) {
        const el = $(target)
        if (el.scrollWidth > el.clientWidth + 1) issues.push('overflow ' + target + id)
        if (/undefined|\[object/.test(el.textContent)) issues.push('missing text ' + target + id)
        if (window.QS_LANG !== 'ru' && /[а-я]/i.test(el.textContent)) issues.push('untranslated ' + target + id)
      }
      const top = scrollY
      for (const n of [0,1]) {
        $('[data-device="'+n+'"]').click()
        if (scrollY !== top) issues.push('jump ' + id)
        if (n && innerWidth <= 430 && $('.phone').offsetWidth < innerWidth*.86) issues.push('small ' + id)
        const spread = $('.display').getBoundingClientRect()
        const regions = Array.from(document.querySelectorAll('.display button'))
          .filter(el => el.offsetWidth && getComputedStyle(el).visibility !== 'hidden')
          .map(el => el.getBoundingClientRect())
        if (!regions.length) issues.push('hidden stage ' + id)
        for (const [j,r] of regions.entries()) {
          if (r.left < spread.left-1 || r.right > spread.right+1 || r.top < spread.top-1 || r.bottom > spread.bottom+1)
            issues.push('crop ' + id + ' ' + n)
          for (const other of regions.slice(j+1)) {
            if (Math.min(r.right,other.right) - Math.max(r.left,other.left) > 1) issues.push('overlap ' + id + ' ' + n)
          }
        }
      }
    }
    return issues
}"""

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM", "/usr/bin/chromium"))
    p = browser.new_page(reduced_motion="reduce")
    errors = []
    p.on("pageerror", lambda exc: errors.append(str(exc)))
    p.on("response", lambda r: errors.append((r.status, r.url)) if r.status >= 400 else None)
    p.goto(base + "?lang=ru#case-autoservice")
    for lang in ["ru", "tr", "en", "ka"]:
        p.select_option(".language select", lang)
        assert p.evaluate("window.QS_LANG") == lang
        for width in [360, 390, 430, 768, 1024, 1440, 1920]:
            p.set_viewport_size({"width":width, "height":880})
            p.evaluate("document.fonts.ready")
            p.evaluate("new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))")
            result = p.evaluate(checks, ids)
            assert not result, (lang, width, result)
    p.set_viewport_size({"width":390, "height":844})
    p.select_option(".language select", "ru")
    p.click("#casePanel .return")
    p.click("#row-autoservice")
    p.click(".phone")
    p.click("#content button")
    assert p.locator("#content img").bounding_box()["width"] > 390
    if p.evaluate("document.fullscreenEnabled"):
        p.click("#fullscreen")
        p.wait_for_function("!!document.fullscreenElement")
    p.click("#viewer form .solid")
    p.wait_for_function("!document.fullscreenElement")
    p.click("#showcase [data-lab]")
    p.select_option("#bay", index=1)
    for _ in range(3):
        p.click("#do")
    p.click("#reset")
    p.goto(base+"?lang=ru#lab")
    for n, project in enumerate(ids):
        p.click(f'#labnav [data-lab="{n}"]')
        if project == "travion":
            p.click("#do")
            assert "tons=" in p.locator(".receipt a[target]").get_attribute("href")
        if project == "salamuri":
            p.click('[data-dish="0"][data-step="1"]')
            p.click("#do")
        if project == "gratuito":
            for state, stock in [(1, 0), (2, 1)]:
                p.select_option("#orderState", index=state)
                assert f"· {stock}" in p.inner_text(".receipt")
        if project in {"myata", "chuburu", "vardis", "ves"}:
            for j in range(p.locator("[data-screen]").count()):
                p.click(f'[data-screen="{j}"]')
            p.click(".labPreview")
            p.keyboard.press("Escape")
        p.click("#bench [data-proposal]")
        assert p.locator("#ref").input_value() == project
    for demo in ["salamuri-menu","salamuri-admin","gratuito-site","gratuito-crm","myata","chuburu","vardis"]:
        p.goto(base + f"work/{demo}/index.html")
        assert p.inner_text("body").strip(), demo
    assert not errors, errors
    print("8 projects, 4 languages, 7 widths, 2 modes, viewer, Lab and 7 local demos passed")
