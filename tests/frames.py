"""Freeze the production timeline in Chromium. Only intercepted responses are modified."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

def instrument(route):
    r = route.fetch()
    source = r.text().replace('function draw(now) {', 'window.redraw=request;function draw(now) {')
    source = source.replace('if (flight) flight.drawn = true;', '')
    source = source.replace('let p = flight?.reverse', 'if(flight&&!flight.reverse)t=window.at;let p = flight?.reverse')
    source = source.replace("canvas.style.visibility = '';", "canvas.style.visibility = '';if(flight&&!flight.reverse&&t<1){flight.trace?.(p);canvas.style.opacity=1-smooth((p-.76)/.24);window.done=t;return}")
    route.fulfill(response=r,body=source)

out=Path(os.getenv('SHOTS','frames'))
out.mkdir(exist_ok=True)
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'), args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport=dict(width=1440,height=900))
    page.route('**/world.js',instrument)
    page.on('pageerror',lambda e: print(e))
    page.goto(os.getenv('QISONA_URL','http://127.0.0.1:3000/qisona/')+'?lang=ru')
    page.wait_for_function('!!window.redraw')
    page.wait_for_timeout(1750)
    for case in ['autoservice','travion','salamuri']:
        page.screenshot(path=out/f'{case}-0.jpg',quality=96)
        page.evaluate('window.at=.25')
        page.locator('#door-'+case).evaluate('a=>a.click()')
        for n in [25,50,75,100]:
            page.evaluate('n=>{window.at=n/100;redraw()}',n)
            page.wait_for_function('at===1?!document.querySelector(".flight"):window.done===at')
            page.screenshot(path=out/f'{case}-{n}.jpg',quality=96)
            print(case,n)
        page.click('#return')
        page.wait_for_selector('#street')
        page.wait_for_function('!document.querySelector(".flight")')
    browser.close()
