(() => {
  const root = document.documentElement;
  const nav = document.querySelector('nav');
  const tabs = [...nav.querySelectorAll('a[href^="#"]')];
  const pages = [...document.querySelectorAll('main article')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const pageForHash = () => pages.find(page => '#' + page.id === location.hash) || pages[0];
  let active = pageForHash();
  let outgoing = null;
  const positions = new Map();
  const effects = new Set();

  function measure() {
    for (const tab of tabs) {
      nav.style.setProperty('--' + tab.className, tab.getBoundingClientRect().width + 'px');
    }
  }
  function select(page) {
    page.classList.add('current');
    const index = Math.min(pages.indexOf(page), 2);
    tabs.forEach((tab, i) => {
      if (i === index) tab.setAttribute('aria-current', page === pages[i] ? 'page' : 'location');
      else tab.removeAttribute('aria-current');
    });
    document.title = page === pages[0] ? 'Agniva Ghosh' : page.querySelector('h1').textContent + ' · Agniva Ghosh';
  }
  function clearOutgoing() {
    if (!outgoing) return;
    outgoing.classList.remove('leaving');
    outgoing.removeAttribute('inert');
    outgoing.removeAttribute('aria-hidden');
    outgoing.style.removeProperty('--previous-top');
    outgoing = null;
  }
  function stop() {
    for (const effect of effects) {
      effect.onfinish = null;
      effect.cancel();
    }
    effects.clear();
    clearOutgoing();
  }
  function animate(node, frames, duration, easing, done) {
    const effect = node.animate(frames, {duration, easing});
    effects.add(effect);
    effect.onfinish = () => {
      effects.delete(effect);
      if (done) done();
    };
  }
  function frame(node) {
    const rect = node.getBoundingClientRect();
    return {
      node, top:rect.top, x:rect.left + rect.width / 2 - root.clientWidth / 2,
      opacity:Number(getComputedStyle(node).opacity)
    };
  }
  function settleHeading(page, distance) {
    const heading = page.querySelector('.intro, h1');
    if (!heading || heading.getBoundingClientRect().top < 0) return;
    animate(heading, [
      {transform:shiftX(-distance * .36)},
      {transform:shiftX(0)}
    ], 345, 'cubic-bezier(.2,.7,.22,1)');
  }
  const shiftX = x => 'translate3d(' + x + 'px,0,0)';
  function navigate() {
    const next = pageForHash();
    if (next === active) return;
    const prev = active;
    const direction = Math.sign(pages.indexOf(next) - pages.indexOf(prev));
    const motion = !reduced.matches && !!Element.prototype.animate;
    // Snapshot both layers before interrupting a transition, including on a fast reversal.
    const layers = motion ? [prev, outgoing].filter(Boolean).map(frame) : [];
    const incoming = layers.find(layer => layer.node === next);
    const source = layers.filter(layer => layer.node !== next)
      .sort((a,b) => b.opacity - a.opacity)[0];
    positions.set(prev.id, window.scrollY);
    stop();
    prev.classList.remove('current');
    if (source && source.opacity > .01) {
      outgoing = source.node;
      outgoing.style.setProperty('--previous-top', source.top + 'px');
      outgoing.classList.add('leaving');
      outgoing.setAttribute('inert', '');
    }
    active = next;
    select(next);
    const returning = next.id === 'research' && (prev.id === 'a370' || prev.id === 'irtysh');
    window.scrollTo(0, returning ? positions.get('research') || 0 : 0);
    next.tabIndex = -1;
    next.focus({preventScroll:true});
    if (!motion) return;
    const distance = direction * Math.min(30, innerWidth * .061);
    if (!incoming) settleHeading(next, distance);
    if (outgoing) {
      outgoing.setAttribute('aria-hidden','true');
      animate(outgoing, [
        {opacity:source.opacity, transform:shiftX(source.x)},
        {opacity:0, transform:shiftX(source.x - distance * .44)}
      ], 160, 'cubic-bezier(.32,0,.5,1)', clearOutgoing);
    }
    const duration = incoming ? 250 : 415;
    const initial = incoming ? incoming.opacity : Math.max(0, .48 - source.opacity);
    animate(next, [
      {transform:shiftX(incoming ? incoming.x : distance)},
      {transform:shiftX(0)}
    ], duration, 'cubic-bezier(.19,.78,.17,1)');
    animate(next, [{opacity:initial},{opacity:1}], incoming ? 170 : 290,
      'cubic-bezier(.36,.02,.22,1)');
  }
  measure();
  select(active);
  root.classList.add('enhanced');
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(measure);
    tabs.forEach(tab => observer.observe(tab));
  } else window.addEventListener('resize', measure);
  if (reduced.addEventListener) reduced.addEventListener('change', stop);
  else reduced.addListener(stop);
  window.addEventListener('hashchange', navigate);
  window.addEventListener('pagehide', stop);
  window.addEventListener('pageshow', navigate);
})();
