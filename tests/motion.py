"""Run against the project mounted at /qisona/. No form submission."""
import os, json
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(os.environ.get('EVIDENCE','/tmp/motion'))
out.mkdir(exist_ok=True,parents=True)
base=os.environ.get('BASE','http://127.0.0.1:3000/qisona/')
errors=[]
def inspect(p):
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.on('response',lambda r: errors.append(str(r.status)+' '+r.url) if r.status>=400 else None)
def shot(name):
    p.screenshot(path=out/(name+'.jpg'),quality=92)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox','--disable-webgl'])
    p=b.new_page(reduced_motion='reduce')
    inspect(p)
    for lang in ['ru','tr','en','ka']:
        p.goto(base+'index-'+lang+'.html')
        assert p.evaluate('QS_LANG')==lang
        for w,h in [(360,740),(390,844),(430,932),(768,1024),(1024,768),(1440,900),(1920,1080)]:
            p.set_viewport_size(dict(width=w,height=h))
            p.evaluate('document.fonts.ready')
            p.wait_for_timeout(120)
            issues=p.evaluate("""()=>{
              const $=s=>document.querySelector(s), r=s=>$(s).getBoundingClientRect()
              const warnings=[]
              if(document.body.scrollWidth>innerWidth)warnings.push('overflow')
              if(!r('.portal').width||!r('.portal').height)warnings.push('portal')
              if(r('.prompts').bottom>r('#works').top || r('.prompts').right>innerWidth)warnings.push('actions')
              if(r('.bar').width+2<$('.bar').scrollWidth)warnings.push('nav')
              if($('#pins').children.length!==8||$('#labnav').children.length!==8)warnings.push('count')
              if(document.querySelector('#render canvas')||$('#collage').childElementCount)warnings.push('motion')
              return warnings
            }""")
            if issues: errors.append([w,lang,issues])
            if w<=430:
                p.locator('#hamb').click()
                assert p.locator('#nav').is_visible()
                p.keyboard.press('Escape')
                if p.locator('#nav').is_visible(): errors.append([w,lang,'menu escape'])
                p.locator('#hamb').blur()
            shot(f'{lang}-{w}')
    p.close()
    for w,h in [(1440,900),(390,844)]:
        p=b.new_page(viewport=dict(width=w,height=h))
        inspect(p)
        p.add_init_script("""window.addEventListener('DOMContentLoaded',()=>{
            window.tl=gsap.globalTimeline.getChildren(false,false,true)[0];tl?.pause(0)
        })""")
        p.goto(base+'?lang=ru')
        for k in range(0,101,25):
            p.evaluate('k=>{tl.progress(k/100)}',k)
            shot(f'intro-{w}-{k}')
        p.locator('header a[href="#street"]').evaluate('e=>e.click()')
        p.wait_for_timeout(1350)
        shot(f'fallback-{w}')
        assert p.locator('.evening').count()
        p.locator('#pins a').last.click()
        p.wait_for_timeout(950)
        assert p.url.endswith('#case-ves'),p.url
        p.close()
    b.close()
print(json.dumps(errors,ensure_ascii=False))
assert not errors
