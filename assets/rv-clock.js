(() => {
  const el = document.getElementById('rv-clock');
  const heroBranding = document.querySelector('.hero-branding');
  if (!el || !heroBranding) return;
  const smallScreen = window.matchMedia('(max-width: 600px)').matches;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let firstVisit = false;
  try {
    firstVisit = sessionStorage.getItem('portfolioClockIntroSeen') !== 'true';
    if (firstVisit) sessionStorage.setItem('portfolioClockIntroSeen', 'true');
  } catch (error) {
    console.warn('Clock intro state is unavailable because session storage could not be accessed.', error);
  }
  const playIntro = firstVisit && !smallScreen && !still;

  if (playIntro) {
    document.body.classList.add('clock-loading');
  } else {
    document.body.classList.add('clock-ready');
  }

  const NS = 'http://www.w3.org/2000/svg';
  const make = (tag, attrs, parent) => {
    const node = document.createElementNS(NS, tag);
    for (const key in attrs) node.setAttribute(key, attrs[key]);
    return parent.appendChild(node);
  };

  const colors = ['#ef6f66', '#6475c9', '#7cc0ee', '#78bd83', '#f6d56b', '#f29dbb',
    '#f59a76', '#9b83c9', '#b08a6c', '#b4b4b4', '#93dce0', '#3a3a3a'];
  const keep = { 0: '#ef6f66', 2: '#7cc0ee', 10: '#78bd83', 20: '#6475c9', 22: '#f6d56b' };

  const svg = make('svg', { viewBox: '0 0 100 100' }, el);
  const dots = [];

  for (let i = 0; i < 25; i++) {
    const x = 10 + (i % 5) * 20;
    const y = 10 + Math.floor(i / 5) * 20;
    const dot = make('circle', { cx: x, cy: y, r: 2.2 }, svg);
    dot.style.fill = playIntro ? colors[i % colors.length] : keep[i] || colors[i % colors.length];
    if (playIntro) {
      const dx = 8 + Math.random() * 84 - x;
      const dy = 8 + Math.random() * 84 - y;
      dot.style.transform = `translate(${dx}px,${dy}px)`;
    } else {
      dot.style.transition = 'none';
    }
    dots.push(dot);
  }

  const hands = make('g', { class: 'hands' }, svg);
  const hand = (length, tail, width, color) =>
    make('line', {
      x1: 50, y1: 50 + tail, x2: 50, y2: 50 - length,
      stroke: color, 'stroke-width': width, 'stroke-linecap': 'round'
    }, hands);
  const hour = hand(22, 0, 3, '#3a3a3a');
  const minute = hand(33, 0, 2.2, '#3a3a3a');
  const second = hand(40, 9, 0.7, '#ef6f66');
  make('circle', { cx: 50, cy: 50, r: 2, fill: '#fff', stroke: '#3a3a3a', 'stroke-width': 1 }, hands);

  function tick() {
    const date = new Date();
    const seconds = date.getSeconds() + date.getMilliseconds() / 1000;
    const minutes = date.getMinutes() + seconds / 60;
    const hours = (date.getHours() % 12) + minutes / 60;
    hour.setAttribute('transform', `rotate(${hours * 30} 50 50)`);
    minute.setAttribute('transform', `rotate(${minutes * 6} 50 50)`);
    second.setAttribute('transform', `rotate(${seconds * 6} 50 50)`);
    requestAnimationFrame(tick);
  }
  tick();

  if (!playIntro) {
    hands.style.transition = 'none';
    el.classList.add('ready');
    return;
  }

  function settle() {
    dots.forEach((dot, i) => {
      dot.style.transitionDelay = `${i * 15}ms, ${400 + i * 15}ms`;
      dot.style.transform = 'none';
      dot.style.fill = keep[i] || colors[i % colors.length];
    });
    window.setTimeout(() => {
      el.classList.add('ready');
      if (!smallScreen) finishClock(true);
    }, 1460);
  }

  function finishClock(animateToHero) {
    const from = el.getBoundingClientRect();
    document.body.classList.add('clock-ready');

    if (!animateToHero || smallScreen) {
      document.body.classList.remove('clock-loading');
      return;
    }

    const to = el.getBoundingClientRect();
    const scale = from.width / to.width;
    const animation = el.animate([
      {
        transformOrigin: 'top left',
        transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${scale})`
      },
      { transformOrigin: 'top left', transform: 'none' }
    ], {
      duration: 300,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)'
    });
    animation.addEventListener('finish', () => {
      window.setTimeout(() => {
        document.body.classList.remove('clock-loading');
      }, 200);
    }, { once: true });
  }

  window.setTimeout(settle, 200);
})();
