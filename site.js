const de = document.documentElement.lang === 'de'
const langLink=document.querySelector('.lang')
function preserveSection() {
  langLink.hash = location.hash
}
preserveSection()
addEventListener('hashchange',preserveSection)
const menu = document.querySelector('#menu')
const nav = document.querySelector('#nav')
const mobile = matchMedia('(max-width:760px)')
function toggle(open) {
  menu.hidden = !mobile.matches
  nav.hidden = mobile.matches && !open
  menu.setAttribute('aria-expanded', String(open))
  menu.textContent = open ? (de?'Schließen':'Close') : (de?'Menü':'Menu')
}
toggle(false)
mobile.addEventListener('change', () => toggle(false))
menu.onclick = () => toggle(nav.hidden)
nav.onclick = () => toggle(false)
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !menu.hidden && !nav.hidden) {
    toggle(false)
    menu.focus()
  }
})
const filters = document.querySelector('#filters')
if (filters) {
  const items = [...document.querySelectorAll('[data-category]')]
  const buttons = [...filters.querySelectorAll('button')]
  filters.hidden = false
  for (const button of buttons) button.onclick = () => {
    for (const b of buttons) b.setAttribute('aria-pressed', String(b === button))
    for (const item of items) item.hidden = button !== buttons[0] && item.dataset.category !== button.dataset.filter
    const n = items.filter(item => !item.hidden && item.matches('article')).length
    const m = items.filter(item => !item.hidden).length - n
    document.querySelector('#count').textContent = de ? n+' ausgewählt · '+m+' weitere' : n+' selected · '+m+' additional'
    if (!n) document.querySelector('#lab').scrollIntoView()
  }
  const copy = document.querySelector('#copy')
  if (navigator.clipboard) {
    copy.hidden = false
    copy.onclick = async () => {
      const feedback = document.querySelector('#feedback')
      try {
        await navigator.clipboard.writeText(document.querySelector('.ct-mail').textContent)
        feedback.textContent = de?'E-Mail-Adresse kopiert':'Email copied'
      } catch {
        feedback.textContent = de?'Bitte die E-Mail-Adresse oben markieren und kopieren.':'Select the email address above to copy it manually.'
      }
    }
  }
}

const loadModel=document.querySelector('#load3d')
if(loadModel){
  const holder=document.querySelector('#board3d')
  const controls=document.querySelector('#controls')
  const status=document.querySelector('#model-status')
  function script(path){
    return new Promise((resolve,reject)=>{
      const tag=document.createElement('script')
      tag.onload=resolve
      tag.onerror=reject
      tag.src=document.querySelector('#model').dataset.root+path
      document.head.append(tag)
    })
  }
  loadModel.hidden=false
  loadModel.onclick=async()=>{
    loadModel.disabled=true
    status.textContent=de?'3D-Modell wird geladen …':'Loading model…'
    try {
      if (!window.THREE) await script('vendor/three.min.js')
      holder.hidden=false
      await script('board.js')
      if (!holder.dataset.ready) throw Error('WebGL unavailable')
      status.textContent=''
      controls.hidden=false
      loadModel.hidden=true
      document.querySelector('#left').focus({preventScroll:true})
    } catch {
      holder.hidden=true
      loadModel.disabled=false
      status.textContent=de?'3D-Ansicht nicht verfügbar. Oben finden Sie die Abbildung und den Schaltplan.':'3D unavailable. See the board image and schematic above.'
    }
  }
}
