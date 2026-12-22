"""Run against the static preview with Python Playwright and Chromium."""
import os
from pathlib import Path
from urllib.parse import urlparse, parse_qs
from playwright.sync_api import sync_playwright

base = os.getenv('QISONA_URL', 'http://127.0.0.1:3000/qisona/')
output = Path(os.getenv('SHOTS', 'captures'))
output.mkdir(exist_ok=True)
sizes = [(360,760),(390,844),(430,932),(768,1024),(1366,768),(1440,900),(1920,1080)]
cases = ['autoservice','travion','salamuri']
errors = []

def ready(page):
    page.wait_for_function('!document.querySelector(".flight")')
    assert page.locator('canvas').count() <= 1

def inspect(page, width):
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), width
    for box in page.locator('.door').all():
        rect = box.bounding_box()
        assert rect['height'] >= 44 and rect['y'] + rect['height'] <= page.viewport_size['height']

def capture(page,name):
    page.screenshot(path=output / f"{name}-{page.viewport_size['width']}.jpg", quality=94)

def measure(page):
    print(page.viewport_size['width'],page.evaluate("""()=>{
    const entries=[...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')];
    return entries.reduce((acc,e)=>{acc[e.name.endsWith('.js')&&e.name.includes('/scene/')?1:0]+=e.encodedBodySize;return acc},[0,0])}"""))

def exercise(page, width):
    click = page.tap if width < 800 else page.click
    page.wait_for_selector('canvas:visible')
    inspect(page,width)
    measure(page)
    capture(page,'street')
    for i in range(10):
        case = cases[i%3]
        source = '#door-'+case
        page.evaluate("""()=>{window.framesMs=[];document.addEventListener('click',()=>{
        let prev=performance.now();requestAnimationFrame(function tick(t){
        if(t>prev)framesMs.push(Math.round(t-prev));prev=t;
        if(document.querySelector('.flight'))requestAnimationFrame(tick)})},{once:true})}""")
        click(source)
        ready(page)
        print(width, i, case, page.evaluate('framesMs'))
        assert page.url.endswith('#case-'+case)
        if i < 3:
            page.wait_for_timeout(250)
            capture(page,case)
        if i == 0:
            page.locator('.console .primary').last.tap() if width<800 else page.locator('.console .primary').last.click()
            assert '03' in page.inner_text('.booked')
            capture(page,'bay')
        if i == 1:
            page.select_option('#city',index=1)
            page.select_option('#tons',value='10')
            click('.console .primary')
            params=parse_qs(urlparse(page.locator('.console a').get_attribute('href')).query)
            assert params==dict(to=['Казань'],tons=['10'],body=['Тентованный'],**{'from':['Москва']})
        if i == 2:
            page.wait_for_function('JSON.parse(sessionStorage.night).menu')
            click('.sample')
            page.wait_for_selector('dialog[open]')
            page.keyboard.press('Escape')
        if i == 5:
            page.go_back()
        elif i == 6:
            page.keyboard.press('Escape')
        else:
            click('#return')
        page.wait_for_selector('#street')
        ready(page)
        assert page.evaluate('document.activeElement.id') == source[1:]
        if i < 3:
            page.wait_for_timeout(1200 if i!=1 else 4300)
            capture(page,'back-'+case)
    assert page.locator('canvas').count()==1
    click('#above')
    page.wait_for_timeout(3000)
    capture(page,'final')
    page.keyboard.press('Escape')
    page.wait_for_selector('#choices:visible')
    print(width, page.evaluate('sessionStorage.night'))

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'), args=['--enable-unsafe-swiftshader'])
    for width,height in sizes:
        page=browser.new_page(viewport=dict(width=width,height=height),has_touch=width<800,reduced_motion='reduce')
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.on('response',lambda r: errors.append(r.url) if r.status>=400 else None)
        for lang in ['ru','en']:
            page.goto(base+'?lang='+lang)
            page.wait_for_timeout(180)
            inspect(page,width)
            assert not page.locator('canvas').count()
            measure(page)
            capture(page,'still-'+lang)
        if width in (390,1440):
            for case in cases+['myata','chuburu','ves','vardis','gratuito']:
                page.goto(base+'?lang=en#case-'+case)
                page.wait_for_selector('#case h1')
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),case
                page.click('#return')
                page.wait_for_selector('#index')
            page.emulate_media(reduced_motion='no-preference')
            page.goto(base+'?lang=ru')
            exercise(page,width)
        page.close()
        assert not errors, errors
    browser.close()
    print('PASS')
