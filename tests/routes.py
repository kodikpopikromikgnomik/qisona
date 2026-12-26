"""Public Pages routes and navigation checks, with no external messages."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os
base=os.environ.get('BASE','http://127.0.0.1:3000/qisona/')
out=Path(os.environ.get('EVIDENCE','/tmp/routes'))
out.mkdir(exist_ok=True,parents=True)
errors=[]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    p=b.new_page(reduced_motion='reduce')
    p.on('pageerror',lambda e: errors.append(str(e)))
    for lang in ['ru','en','ka','tr']:
        for name in ['crm','web','telegram']:
            assert p.goto(base+name+'-'+lang+'.html').status==200
            assert p.evaluate('QS_LANG')==lang
            for w,h in [(360,740),(390,844),(430,932),(768,1024),(1024,768),(1440,900),(1920,1080)]:
                p.set_viewport_size(dict(width=w,height=h))
                p.evaluate('document.fonts.ready')
                if p.evaluate('document.documentElement.scrollWidth>innerWidth'):errors.append([lang,w,name])
                if w in [390,1440] and lang=='ru':p.screenshot(path=out/f'{name}-{w}.jpg',full_page=True)
            p.locator('.q-split a').click()
            p.wait_for_timeout(200)
            assert p.evaluate('QS_LANG')==lang
            if name=='telegram':assert p.locator('#arena').evaluate('e=>e.open')
            else:assert p.locator('.display').get_attribute('data-id')==('myata' if name=='crm' else 'gratuito')
    for route in ['street','choices','builder','arena','case-ves']:
        p.goto(base+'index.html?lang=ru#'+route)
        p.wait_for_timeout(200)
        if route in ['street','choices']:assert p.locator('.evening').count()
        elif route.startswith('case'):assert p.locator('.display').get_attribute('data-id')=='ves'
        else:assert p.locator('#'+route).evaluate('e=>e.open')
    p.close()
    p=b.new_page()
    p.add_init_script('Object.defineProperty(navigator.connection,"saveData",{value:true})')
    p.goto(base+'?lang=ru#street')
    p.wait_for_timeout(600)
    assert p.locator('.still.evening').count() and not p.locator('#render canvas').count()
    p.close()
    p=b.new_page()
    p.goto(base+'?lang=ru')
    p.keyboard.press('Escape')
    assert p.locator('#skip').is_hidden()
    p.reload()
    assert p.locator('#skip').is_hidden()
    b.close()
assert not errors,errors
print('Service routes, old hashes, saveData, skip and session replay passed')
