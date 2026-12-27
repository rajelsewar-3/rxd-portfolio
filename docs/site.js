const $ = selector => document.querySelector(selector)
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const home = $('#home')
const video = $('video')
const toggle = $('#toggle')
const sound = $('#sound')
const film = $('.film')
const saveData = navigator.connection?.saveData
const pixels = Math.min(innerWidth, innerHeight*16/9) * devicePixelRatio
const highRes = pixels > 2560 && !saveData
video.src = highRes ? 'assets/intro-4k.mp4' :
  (innerWidth <= 800 || saveData ? 'assets/intro-small.mp4' : 'assets/intro.mp4')
let auto = !motion.matches && !saveData
let inView = home.getBoundingClientRect().bottom > 1
function playback(){
  if(auto && !document.hidden && inView){
    video.play().catch(error=>{
      if(error.name !== 'AbortError') auto = false
    })
  }else video.pause()
}
toggle.onclick = ()=>{
  auto = video.paused
  if(video.ended) video.currentTime = 0
  playback()
}
sound.onclick = ()=>{
  video.muted = !video.muted
  sound.setAttribute('aria-label',video.muted?'Unmute intro':'Mute intro')
  $('.waves').setAttribute('d',video.muted?'M16 8L22 15M16 15L22 8':'M16 8Q20 12 16 16M19 5Q26 12 19 19')
  if(!video.muted && video.paused) toggle.click()
}
video.onplaying = ()=>film.classList.toggle('started',!video.paused)
video.onplay = video.onpause = ()=>{
  if(video.paused) film.classList.remove('started')
  toggle.setAttribute('aria-label', video.paused?'Play intro':'Pause intro')
  $('#toggle path').setAttribute('d', video.paused?'M5 2 18 10 5 18Z':'M4 3H8V17H4ZM12 3H16V17H12Z')
}
video.onended = ()=>{
  auto = false
  toggle.setAttribute('aria-label','Replay intro')
}
video.onerror = ()=>{
  if(video.src.endsWith('intro-4k.mp4')){
    video.src='assets/intro.mp4'
    playback()
    return
  }
  auto = false
  film.classList.remove('started')
  toggle.disabled = sound.disabled = true
  toggle.title = 'Video unavailable'
}
document.addEventListener('visibilitychange',playback)
motion.addEventListener('change',()=>{
  auto = !motion.matches && !saveData
  playback()
})

// Reserve the final line breaks and animate just the word currently being written.
function setupWriting(){
  if(!('IntersectionObserver' in window) || !Element.prototype.animate || motion.matches) return
  const bio = $('#bio')
  const button = $('#writing')
  const words = []
  for(const p of bio.children){
    const text = p.textContent
    p.replaceChildren()
    for(const part of text.split(/(\s+)/)){
      if(!part.trim()){
        p.append(part)
        continue
      }
      const word = document.createElement('span')
      word.textContent = part
      p.append(word)
      words.push(word)
    }
  }
  let stroke
  function finish(){
    stroke?.cancel()
    stroke = null
    bio.classList.remove('writing')
    button.textContent = 'Replay'
  }
  function write(){
    if(motion.matches) return
    button.textContent = 'Show all'
    for(const word of words) word.classList.remove('written')
    bio.classList.add('writing')
    function next(i){
      if(i === words.length) return finish()
      const word = words[i]
      word.classList.add('written')
      const text = word.textContent
      stroke = word.animate([
        {clipPath:'inset(-30% 112% -30% -12%)'},
        {clipPath:'inset(-30% -16% -30% -12%)'}
      ],{duration:24+text.length*9,endDelay:/[.!?]$/.test(text)?100:0})
      stroke.onfinish = event=>{if(event.target===stroke) next(i+1)}
    }
    next(0)
  }
  const observer = new IntersectionObserver(([entry])=>{
    if(entry.isIntersecting){
      observer.disconnect()
      button.hidden = motion.matches
      write()
    }
  },{rootMargin:'0px 0px -70px 0px'})
  observer.observe(bio)
  button.onclick = ()=>stroke ? finish() : write()
  motion.addEventListener('change',()=>{
    if(motion.matches) finish()
    button.hidden = motion.matches
  })
}
setupWriting()

// Size the complete letter, including words that have yet to be revealed.
// The small viewport stays stable while a mobile browser hides its address bar.
let previousIntroHeight = home.clientHeight
function fitLetter(){
  const letter = $('.letter')
  const bio = $('#bio')
  const panel = getComputedStyle($('#about'))
  const introHeight = home.clientHeight
  const aligned = Math.abs(scrollY - previousIntroHeight) <= 1
  const space = introHeight - parseFloat(panel.paddingTop) - parseFloat(panel.paddingBottom)
  bio.classList.remove('compact')
  bio.style.setProperty('--writing-size','15px')
  const compact = letter.offsetHeight > space
  bio.classList.toggle('compact',compact)
  let low = compact ? 14 : 15, high = 52
  while(high - low > .2){
    const size = (low + high) / 2
    bio.style.setProperty('--writing-size',size+'px')
    if(letter.offsetHeight <= space - 1) low = size
    else high = size
  }
  bio.style.setProperty('--writing-size',low+'px')
  // Keep an already aligned panel in place on rotation or window resize.
  if(aligned && previousIntroHeight !== introHeight){
    window.scrollTo({top:introHeight,behavior:'instant'})
  }
  previousIntroHeight = introHeight
}
// Resize after observer delivery so the other sections can remeasure safely.
if('ResizeObserver' in window){
  new ResizeObserver(()=>requestAnimationFrame(fitLetter)).observe(home)
}else window.addEventListener('resize',fitLetter)
document.fonts.ready.then(fitLetter)

for(const item of channel.collaborators){
  const link = document.createElement(item.url?'a':'span')
  if(item.url){
    link.href=item.url
    link.target='_blank'
    link.rel='noopener'
  }
  if(item.logo){
    const image=new Image()
    image.loading='lazy'
    image.alt=''
    image.src=item.logo
    link.append(image)
  }
  link.className='person'
  link.append(item.name)
  $('.people').append(link)
}
$('#upcoming').hidden = channel.collaborators.length > 0

// Limit pointer work to one transform per frame. Measure the surface only on entry.
const tilt = matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)')
for(const surface of document.querySelectorAll('.card,.booth')){
  let bounds, pending, x, y
  surface.onpointerenter = e=>{
    if(tilt.matches && e.pointerType==='mouse') bounds = surface.getBoundingClientRect()
  }
  surface.onpointermove = e=>{
    if(!bounds || !tilt.matches) return
    x = (e.clientX-bounds.left)/bounds.width-.5
    y = (e.clientY-bounds.top)/bounds.height-.5
    if(!pending) pending=requestAnimationFrame(()=>{
      pending=0
      const range = surface.classList.contains('card') ? 8 : 3
      surface.style.transform = 'perspective(1400px) rotateX('+(-y*range)+'deg) rotateY('+(x*range)+'deg)'
    })
  }
  surface.onpointerleave = surface.onpointercancel = ()=>{
    cancelAnimationFrame(pending)
    pending = bounds = null
    surface.style.removeProperty('transform')
  }
  tilt.addEventListener('change',surface.onpointerleave)
}
if('IntersectionObserver' in window && !motion.matches){
  const reveal = new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      if(!isIntersecting) continue
      target.classList.add('arrived')
      reveal.unobserve(target)
    }
  },{rootMargin:'0px 0px -64px 0px'})
  document.querySelectorAll('.card,.skeletons,.letter,.section-intro,.forecast-intro').forEach(el=>reveal.observe(el))
}

function menu(open){
  $('#nav').classList.toggle('open',open)
  $('#menu').setAttribute('aria-expanded',String(open))
  $('#menu').textContent=open?'×':'☰'
}
$('#menu').onclick = ()=>menu(!$('#nav').classList.contains('open'))
$('header').addEventListener('click',event=>{if(event.target.closest('a')) menu(false)})
document.addEventListener('keydown',event=>{if(event.key==='Escape') menu(false)})
const links = [...document.querySelectorAll('nav a')]
const sections = links.map(link=>$(link.hash))
let tops, height, bottom, last=-1, pending=false
function update(){
  pending=false
  const y=window.scrollY
  const current=Math.max(0,tops.filter(top=>top<=y+height*.42).length-1)
  if(inView !== (y < height-1)){
    inView = !inView
    playback()
  }
  if(last!==current){
    document.body.classList.toggle('past',current>0)
    links.forEach((link,i)=>i===current?link.setAttribute('aria-current','location'):link.removeAttribute('aria-current'))
    last=current
  }
}
function measure(){
  tops=sections.map(el=>el.offsetTop)
  height=home.offsetHeight
  bottom=document.documentElement.scrollHeight-innerHeight
  update()
}
window.addEventListener('scroll',()=>{
  if(!pending){
    pending=true
    requestAnimationFrame(update)
  }
},{passive:true})
window.addEventListener('resize',measure)
if('ResizeObserver' in window){
  const layout=new ResizeObserver(measure)
  sections.forEach(el=>layout.observe(el))
}
measure()
playback()

// Elastic edge feedback without intercepting native wheel inertia or touch scrolling.
let spring, previousY
function stretch(delta){
  if(motion.matches || !Element.prototype.animate || !delta || spring?.playState==='running') return
  const atStart=scrollY<=0 && delta<0
  if(!atStart && !(scrollY>=bottom-1 && delta>0)) return
  const target=atStart?$('.intro-scene'):$('.shelves')
  const d=-Math.sign(delta)*Math.min(34,8+Math.sqrt(Math.abs(delta))*2)
  spring=target.animate([0,d,-d*.19,d*.055,0].map(n=>({
    transform:'translate3d(0,'+n+'px,0)',easing:'ease-out'
  })),{duration:550})
}
window.addEventListener('wheel',e=>{
  if(!e.ctrlKey && !e.target.closest('nav')) stretch(e.deltaY)
},{passive:true})
window.addEventListener('touchstart',e=>{previousY=e.touches[0].clientY},{passive:true})
window.addEventListener('touchmove',e=>{
  const next=e.touches[0].clientY
  if(e.touches.length===1 && !e.target.closest('nav')) stretch(previousY-next)
  previousY=next
},{passive:true})
