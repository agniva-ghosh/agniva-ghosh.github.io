(() => {
  const nav = document.querySelector('nav');
  const tabs = [...nav.querySelectorAll('a[href^="#"]')];
  const pages = [...document.querySelectorAll('main article')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const current = () => pages.find(p => p.matches(':target')) || pages[0];
  let previous = current();
  const running = new Set();
  function measure() {
    for (const tab of tabs) {
      nav.style.setProperty('--' + tab.className, tab.getBoundingClientRect().width + 'px');
    }
  }
  function highlight(page) {
    const active = Math.min(pages.indexOf(page), 2);
    tabs.forEach((tab, i) => {
      if (i === active) tab.setAttribute('aria-current', page === pages[i] ? 'page' : 'location');
      else tab.removeAttribute('aria-current');
    });
    document.title = page === pages[0] ? 'Agniva Ghosh' : page.querySelector('h1').textContent + ' · Agniva Ghosh';
  }
  function cancel() {
    running.forEach(anim => anim.cancel());
    running.clear();
  }
  function move(element, distance, duration, delay) {
    const animation = element.animate([
      {opacity:0, transform:'translate3d(' + distance + 'px,0,0)'},
      {opacity:1, transform:'translate3d(0,0,0)'}
    ], {duration,delay,fill:'backwards',easing:'cubic-bezier(.18,.78,.22,1)'});
    running.add(animation);
    animation.onfinish = () => running.delete(animation);
  }
  measure();
  highlight(previous);
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(measure);
    tabs.forEach(tab => observer.observe(tab));
  } else window.addEventListener('resize', measure);
  if (!Element.prototype.animate) return;
  document.documentElement.classList.add('enhanced');
  reduce.addEventListener('change', cancel);
  window.addEventListener('hashchange', () => {
    const page = current();
    if (page === previous) return;
    cancel();
    const direction = Math.sign(pages.indexOf(page) - pages.indexOf(previous));
    previous = page;
    highlight(page);
    page.tabIndex = -1;
    page.focus({preventScroll:true});
    if (reduce.matches) return;
    const dx = direction * Math.min(innerWidth * .037, 23);
    move(page,dx,295,0);
    const heading = page.querySelector('.intro, h1');
    if (heading) move(heading,dx * .32,270,0);
    const profiles = page.querySelector('.profiles');
    if (profiles && profiles.getBoundingClientRect().top < innerHeight) move(profiles,dx * .35,260,42);
  });
})();
