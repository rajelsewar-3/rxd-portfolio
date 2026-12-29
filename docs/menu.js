// Keep the same links usable when previewing the static site directly from disk.
if(location.protocol==='file:'){
  for(const link of document.querySelectorAll('a[href]')){
    const url=new URL(link.href)
    if(url.protocol==='file:' && url.pathname.endsWith('/')){
      url.pathname+='index.html'
      link.href=url.href
    }
  }
}
function menu(open){
  document.querySelector('#nav').classList.toggle('open',open)
  document.querySelector('#menu').setAttribute('aria-expanded',String(open))
  document.querySelector('#menu').textContent=open?'×':'☰'
}
document.querySelector('#menu').onclick = ()=>menu(!document.querySelector('#nav').classList.contains('open'))
document.querySelector('header').addEventListener('click',event=>{if(event.target.closest('a')) menu(false)})
document.addEventListener('keydown',event=>{if(event.key==='Escape') menu(false)})
