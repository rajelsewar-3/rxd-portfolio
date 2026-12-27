// All favourites and the last verified copy of the contribution calendar live in content.js.
const forecast = channel.forecast
$('#github').href = 'https://github.com/' + forecast.github
$('#github').textContent = '@' + forecast.github + ' ↗'

function setupCalendar(){
  const day = 86400000
  const grid = $('#heatmap')
  const calendar = $('.calendar')
  const activity = $('#activity')
  const months = $('#months')
  const format = new Intl.DateTimeFormat('en-GB',{timeZone:'UTC', day:'numeric', month:'short', year:'numeric'})
  const month = new Intl.DateTimeFormat('en-GB',{timeZone:'UTC',month:'short'})
  const countText = n => n + (n === 1 ? ' contribution' : ' contributions')
  let summary

  function render({from,through,active}){
    const start = Date.parse(from)
    const end = Date.parse(through)
    const first = start - new Date(start).getUTCDay()*day
    const weeks = Math.floor((end-first)/(7*day))+1
    const days = document.createDocumentFragment()
    const labels = document.createDocumentFragment()
    let total = 0
    let prevMonth
    $('.year').style.setProperty('--weeks',weeks)
    for(let t=first; t<=end; t+=day){
      const stamp = new Date(t)
      const date = stamp.toISOString().slice(0,10)
      const cell = document.createElement('i')
      if(stamp.getUTCDay() === 0){
        const label = document.createElement('span')
        if(stamp.getUTCMonth() !== prevMonth && end-t>=day*16){
          label.textContent = month.format(stamp)
          label.classList.toggle('minor',stamp.getUTCMonth()%2!==0)
        }
        prevMonth = stamp.getUTCMonth()
        labels.append(label)
      }
      if(t>=start){
        const {count,level} = active[date] || {count:0,level:0}
        total += count
        cell.dataset.level = level
        cell.title = format.format(stamp) + ' · ' + countText(count)
      }else cell.style.visibility = 'hidden'
      days.append(cell)
    }
    months.replaceChildren(labels)
    grid.replaceChildren(days)
    summary = countText(total) + ' · ' + format.format(start) + ' – ' + format.format(end)
    grid.setAttribute('aria-label',summary)
    activity.textContent = summary
  }
  function inspect(event){
    activity.textContent = event.target.title || summary
  }
  grid.addEventListener('pointerover',inspect)
  grid.addEventListener('click',inspect)
  calendar.addEventListener('pointerleave',()=>{activity.textContent = summary})
  const snapshot = forecast.snapshot
  render(snapshot)

  // The static site cannot use a private token. Only replace the snapshot with
  // a complete, newer public calendar, or an update to its most recent day.
  async function refresh(){
    const controller = new AbortController()
    const timeout = setTimeout(()=>controller.abort(),8000)
    try{
      const url = 'https://github-contributions-api.jogruber.de/v4/' + encodeURIComponent(forecast.github) + '?y=last'
      const response = await fetch(url,{signal:controller.signal,referrerPolicy:'no-referrer',credentials:'omit'})
      if(!response.ok) return
      const {contributions} = await response.json()
      if(!Array.isArray(contributions) || contributions.length<365 || contributions.length>373) return
      const from = contributions[0].date
      const through = contributions[contributions.length-1].date
      if(through<snapshot.through) return
      const active = {}
      for(const [i,entry] of contributions.entries()){
        const {date,count,level} = entry
        if(!/^\d{4}-\d{2}-\d{2}$/.test(date) || Date.parse(date)!==Date.parse(from)+i*day ||
           !Number.isSafeInteger(count) || count<0 || !Number.isInteger(level) || level<0 || level>4) return
        if(count) active[date] = {count,level}
      }
      if(through===snapshot.through && JSON.stringify(active)===JSON.stringify(snapshot.active)) return
      render({from,through,active})
    }catch{
      // The dated local calendar remains usable offline and when the service is unavailable.
    }finally{ clearTimeout(timeout) }
  }
  if('IntersectionObserver' in window && navigator.onLine){
    const nearby = new IntersectionObserver(entries=>{
      if(entries.some(entry=>entry.isIntersecting)){
        nearby.disconnect()
        refresh()
      }
    },{rootMargin:'300px'})
    nearby.observe(calendar)
  }
}
setupCalendar()

function cover(item){
  const image = new Image()
  image.loading = 'lazy'
  image.decoding = 'async'
  image.alt = ''
  image.src = item.image
  return image
}

function destination(item){
  const link = document.createElement('a')
  link.href = item.url
  link.target = '_blank'
  link.rel = 'noopener'
  const name = document.createElement('span')
  name.textContent = item.name
  if(item.artist || item.detail){
    const detail = document.createElement('span')
    detail.textContent = item.artist || item.detail
    name.append(detail)
  }
  link.append(name)
  return link
}

for(const album of forecast.albums){
  const deck = document.createElement('li')
  const platter = document.createElement('button')
  platter.className = 'platter'
  const updateLabel = ()=>{
    const verb=platter.classList.contains('stopped') ? 'Resume' : 'Pause'
    platter.title = verb+' record animation · '+album.name
    platter.setAttribute('aria-label',platter.title)
  }
  platter.onclick = ()=>{
    platter.classList.toggle('stopped')
    updateLabel()
  }
  updateLabel()
  const record = document.createElement('span')
  record.className = 'record'
  record.append(cover(album))
  const arm = document.createElement('span')
  arm.className = 'arm'
  platter.append(record,arm)
  const link = destination(album)
  link.title = 'Open on Spotify'
  link.prepend(cover(album))
  deck.append(platter,link)
  $('#albums').append(deck)
}
for(const group of ['games','shows']){
  for(const item of forecast[group]){
    const row = document.createElement('li')
    const link = destination(item)
    link.prepend(cover(item))
    row.append(link)
    $('#'+group).append(row)
  }
}

const animationToggle = $('#motion-toggle')
const booth = $('.booth')
function syncDecks(){
  for(const deck of booth.querySelectorAll('.platter')){
    deck.disabled = motion.matches || booth.classList.contains('paused') || !('IntersectionObserver' in window)
  }
}
syncDecks()
motion.addEventListener('change',syncDecks)
if('IntersectionObserver' in window){
  new IntersectionObserver(([entry])=>{
    booth.classList.toggle('in-view',entry.isIntersecting)
  }).observe(booth)
  animationToggle.hidden = false
  animationToggle.onclick = ()=>{
    const paused = booth.classList.toggle('paused')
    animationToggle.textContent = paused ? 'Resume motion' : 'Pause motion'
    syncDecks()
  }
}
