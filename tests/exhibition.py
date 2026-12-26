"""Capture rendered homepages and follow actual exhibition links. No message is sent."""
from pathlib import Path
import os,json
from playwright.sync_api import sync_playwright
base=os.environ.get('BASE','http://127.0.0.1:3000/qisona/')
out=Path(os.environ.get('EVIDENCE','/tmp/exhibition'))
out.mkdir(exist_ok=True,parents=True)
errors=[]
sizes=[(360,740),(390,844),(430,932),(768,1024),(1024,768),(1440,900),(1920,1080)]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    p=browser.new_page(reduced_motion='reduce')
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.on('response',lambda r: errors.append(r.url) if r.status>=400 else None)
    p.set_default_timeout(10000)
    for lang in ['ru','en','tr','ka']:
        p.goto(base+'index-'+lang+'.html')
        for w,h in sizes:
            p.set_viewport_size(dict(width=w,height=h))
            p.evaluate("""async()=>{
              scrollTo(0,0)
              await document.fonts.ready
              await Promise.all([...document.images].filter(el=>el.offsetWidth).map(el=>{
                el.loading='eager'
                return el.decode()
              }))
            }""")
            p.wait_for_timeout(120)
            issues=p.evaluate("""()=>{
              const list=[],all=s=>[...document.querySelectorAll(s)],box=s=>document.querySelector(s).getBoundingClientRect()
              if(box('#works').top>innerHeight+30)list.push('works below fold')
              if(box('.pitch p').bottom>box('.prompts').top)list.push('CTA')
              if(all('.piece').length!==8||box('#casePanel').height||box('#lab').height)list.push('duplicate')
              if(document.body.innerText.includes('undefined'))list.push('locale')
              for(const e of all('section,.piece,.credit,.caption,.opening,header,.bar,.pitch,.prompts,h1,h2,.process,.people,.map,.contact')){
                if(e.offsetWidth&&e.scrollWidth>e.clientWidth+2&&e.id!=='opening'&&!e.classList.contains('opening'))list.push(e.id||e.className||e.tagName)
              }
              return list
            }""")
            if issues:errors.append([lang,w,issues])
            p.screenshot(path=out/f'page-{lang}-{w}.jpg',quality=84,full_page=True)
            print(lang,w,issues,flush=True)
    for w,h in [sizes[1],sizes[-2]]:
        p.set_viewport_size(dict(width=w,height=h))
        p.goto(base+'?lang=ru')
        p.click('.prompts .solid')
        for i in range(8):
            card=p.locator('.piece').nth(i)
            link=card.locator('a').first
            url=link.get_attribute('href')
            link.click()
            assert p.url.endswith(url) and p.is_visible('#casePanel') and p.is_visible('#bench')
            assert p.locator('.display').get_attribute('data-id')==url[6:]
            p.click('#casePanel .return')
            p.wait_for_selector('#catalog:visible')
            card.locator('[data-trial]').click()
            assert p.locator('#bench').evaluate('e=>e.getBoundingClientRect().top<innerHeight')
            assert p.locator('#labnav [aria-pressed=true]').get_attribute('data-lab')==str(i)
            p.go_back()
            p.wait_for_selector('#catalog:visible')
        p.click('.prompts a[href="#contact"]')
        p.click('#builder summary')
        assert p.is_visible('#task') and not p.is_visible('#biz')
        p.fill('#task','Test & QA')
        p.click('#draft summary')
        assert 'Test & QA' in p.inner_text('#out')
    browser.close()
print(json.dumps(errors,ensure_ascii=False))
assert not errors,errors
