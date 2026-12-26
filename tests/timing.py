"""Small local lab sample, not field Web Vitals. No network throttling."""
from playwright.sync_api import sync_playwright
import os,json
base=os.environ.get('BASE','http://127.0.0.1:3000/qisona/')
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox','--enable-unsafe-swiftshader'])
    for w,h in [(390,844),(1440,900)]:
        for iteration in range(3):
            p=browser.new_page(viewport=dict(width=w,height=h),has_touch=w<500)
            p.add_init_script("""window.data={lcp:0,cls:0,events:[]}
                for (const type of ['largest-contentful-paint','layout-shift','event']){
                    new PerformanceObserver(list=>list.getEntries().forEach(e=>{
                      if(type==='largest-contentful-paint')data.lcp=e.startTime
                      if(type==='layout-shift'&&!e.hadRecentInput)data.cls+=e.value
                      if(type==='event'&&e.interactionId)data.events.push(e.duration)
                    })).observe({type,buffered:true,durationThreshold:16})
                }""")
            p.goto(base+'?lang=ru')
            p.wait_for_timeout(2600)
            p.locator('.prompts .solid').click()
            p.wait_for_timeout(450)
            p.locator('#row-autoservice').click()
            p.wait_for_timeout(650)
            p.locator('[data-device="1"]').first.click()
            p.wait_for_timeout(650)
            print(w,iteration,json.dumps(p.evaluate('data')),flush=True)
            p.close()
    browser.close()
