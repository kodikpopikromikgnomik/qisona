"""Local World, meeting, showreel and 404 tests. Run with a local /qisona/ server."""
from os import getenv
from urllib.parse import parse_qs, urlparse
from playwright.sync_api import sync_playwright

base = getenv('BASE', 'http://127.0.0.1:3000/qisona/')
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=getenv("CHROMIUM", "/usr/bin/chromium"))
    errors = []
    for width in [int(w) for w in getenv("WIDTHS","360,390,430,768,1024,1440,1920").split(",")]:
        p = browser.new_page(viewport={'width': width, 'height': 850}, reduced_motion='reduce')
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.set_default_timeout(12000)
        p.goto(base + 'index.html?lang=ru#meet')
        p.wait_for_selector('#globe:visible')
        p.click('#east')
        p.focus('#west')
        p.keyboard.press('Enter')
        p.click('#overview')
        assert p.is_visible('#earth') and not p.is_visible('#globe')
        p.click('#overview')
        assert p.is_visible('#globe')
        for lang in ['ru','en','ka','tr']:
            p.select_option('.language select',lang)
            for city in ['msk', 'tbs', 'kut']:
                p.click('[data-place="%s"]' % city)
                assert p.inner_text('.visit h3') == p.inner_text('[data-place="%s"]' % city)
                p.click('.visit a')
                assert p.input_value('#place') == city and p.input_value('#format') == 'local'
            p.fill('#nm','Studio & Co')
            p.fill('#task','A & B # 1?')
            if not p.is_visible('#out'):p.click('#draft summary')
            for selector, key in [('#tgl','text'), ('#emailDraft','body')]:
                link = p.get_attribute(selector,'href')
                assert parse_qs(urlparse(link).query)[key][0] == p.inner_text('#out')
            if lang != 'ru':
                assert not p.locator('#brief').evaluate(r'el=>/[а-яё]/i.test(el.innerText)'), p.inner_text('#brief')
            assert p.is_hidden('#showreel video')
            assert p.evaluate("['meet','team','showreel','contact'].every(id=>{const el=document.getElementById(id);return el.scrollWidth<=el.clientWidth+1})")
        p.goto(base + '404.html')
        for lang in ['ru','en','ka','tr']:
            p.select_option('select',lang)
            assert p.get_attribute('html','lang') == lang
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
            assert p.locator('nav a').evaluate_all("aa=>aa.map(a=>a.hash)") == ['','#works','#contact']
            assert p.locator('nav a').evaluate_all("aa=>aa.every(a=>a.pathname==='/qisona/')")
        print(width, 'passed', flush=True)
        p.close()
    assert not errors, errors
    browser.close()
