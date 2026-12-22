const menu=document.querySelector('.menu');
const links=document.querySelector('#navlinks');
const classes=document.querySelector('.classes');
menu.hidden=false;
function toggle(open){
  menu.setAttribute('aria-expanded',String(open));
  links.classList.toggle('open',open);
  if (!open) classes.open=false;
}
menu.addEventListener('click',()=>toggle(!links.classList.contains('open')));
document.addEventListener('click',e=>{
  if(!e.target.closest('.classes')) classes.open=false;
  if(e.target.closest('a') || !e.target.closest('header')) toggle(false);
});
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape')return;
  if(classes.open){classes.open=false;classes.querySelector('summary').focus()}
  else if(links.classList.contains('open')){toggle(false);menu.focus()}
});
const check=document.querySelector('#checkin');
if(check){
  const amount=document.querySelector('#amount');
  const result=document.querySelector('#done');
  check.disabled=false;
  check.addEventListener('click',()=>{
    const checked=check.closest('.register').classList.toggle('checked');
    check.textContent=checked?check.dataset.back:check.dataset.start;
    amount.textContent=checked?amount.dataset.done:amount.dataset.start;
    result.hidden=!checked;
  });
}

// Leave preview pages, opt-outs and the no-JS links untagged.
function measureStoreLinks() {
  const url = new URL(location.href);
  if (url.origin !== 'https://lessonos.app' || navigator.webdriver ||
      navigator.globalPrivacyControl || navigator.doNotTrack === '1' ||
      ['qa', 'preview', 'test'].some(key => url.searchParams.has(key))) return;

  const match = /^\/(zh\/)?(?:(martial-arts|dance-class|fitness-class|tutor)-attendance\/)?$/.exec(url.pathname);
  if (!match) return;
  const language = match[1] ? 'zh' : 'en';
  const page = match[2] || 'home';
  const apple = 'https://apps.apple.com/app/lessonos/id6761799063';
  const play = 'https://play.google.com/store/apps/details?id=com.cjtoolseram.lessonos';
  const destinations = new Map([
    [apple, ['apple', 'https://apps.apple.com/app/apple-store/id6761799063?pt=128750123&ct=lessonos_web&mt=8']],
    [play, ['play', play + '&referrer=' + encodeURIComponent('utm_source=lessonos.app&utm_medium=website&utm_campaign=lessonos_web')]]
  ]);

  for (const link of document.querySelectorAll('a[href]')) {
    const destination = destinations.get(link.href);
    if (!destination) continue;
    const [store, campaign] = destination;
    const position = link.closest('#download') ? 'bottom' : 'top';
    link.href = campaign;
    function count(event) {
      if (!event.isTrusted || event.defaultPrevented ||
          event.button !== (event.type === 'auxclick' ? 1 : 0)) return;
      // Never delay, cancel or redirect the store navigation. No query string or body.
      fetch('/_store/' + [language, page, store, position].join('/'), {
        method: 'POST', mode: 'same-origin', credentials: 'omit',
        referrerPolicy: 'origin', keepalive: true, redirect: 'error'
      }).catch(() => {});
    }
    link.addEventListener('click', count);
    link.addEventListener('auxclick', count);
  }
}
measureStoreLinks();
