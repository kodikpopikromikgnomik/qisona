// The first visit assembles the mark from existing portfolio photography.
// No loading timer or interaction lock. Native navigation cancels the sequence.
(() => {
  const box = document.querySelector('#collage')
  const q = document.querySelector('.portal > img')
  const skip = document.querySelector('#skip')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  if (!window.gsap || location.hash || scrollY || reduce.matches || navigator.connection?.saveData) return
  try {
    if (sessionStorage.getItem('q-intro')) return
    sessionStorage.setItem('q-intro', '1')
  } catch {}
  const pictures = ['gratuito','myata','chuburu','salamuri','travion','vardis','ves']
  const frames = pictures.map(name=>'cover/'+name+'-s.jpg').concat(
    'os/orders.webp','shot/travion-form.jpg','os/analytics.webp','shot/v-ka.jpg',
    'shot/g-crm.jpg','os/mobile.webp','shot/m-pay.jpg','os/finance.webp')
  for (let i=0; i<17; i++) {
    const photo = new Image()
    photo.alt = ''
    photo.src = 'assets/img/'+frames[i%frames.length]
    const a=2*Math.PI*i/14
    photo.style.left = (42.5+(i<14?29*Math.cos(a):6+(i-14)*10))+'%'
    photo.style.top = (44+(i<14?29*Math.sin(a):6+(i-14)*10))+'%'
    box.append(photo)
  }
  skip.hidden=false
  const events=new AbortController()
  function finish() {
    timeline.kill()
    q.style.removeProperty('opacity')
    box.replaceChildren()
    if (document.activeElement===skip) document.querySelector('.prompts .solid').focus({preventScroll:true})
    skip.hidden=true
    events.abort()
  }
  const timeline=gsap.timeline({onComplete:finish})
  timeline.from(box.children,{x:i=>Math.cos(i*1.72)*box.clientWidth*.44,y:i=>Math.sin(i*1.72)*innerHeight*.44,
    rotation:i=>i*19-120,scale:.6,opacity:0,duration:.64,ease:'power3.out',stagger:.018})
    .fromTo(q,{opacity:.06},{opacity:1,duration:.48},.63)
    .to(box.children,{scale:.58,opacity:0,duration:.27,stagger:.014},.75)
  const opts={signal:events.signal}
  skip.addEventListener('click',finish,opts)
  reduce.addEventListener('change',finish,opts)
  window.addEventListener('scroll',finish,opts)
  window.addEventListener('keydown',e=>{if(e.key==='Escape')finish()},opts)
})()
