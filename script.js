/* TS Custom Prints: small, dependency-free interactions. */
{
  const doc = document.documentElement;
  doc.classList.add('js');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];

  // Year in footer
  const yr = $('#yr');
  if (yr) yr.textContent = new Date().getFullYear();

  // Header background on scroll
  const top = $('#top');
  const onScroll = () => top.classList.toggle('scrolled', scrollY > 30);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile menu
  const btn = $('#menuBtn'), nav = $('#nav');
  btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', open);
    nav.classList.toggle('open', open);
  });
  nav.addEventListener('click', e => {
    if (e.target.closest('a')) { btn.setAttribute('aria-expanded', 'false'); nav.classList.remove('open'); }
  });

  // Rotating hero word
  const words = ['your ideas.', 'your photo.', 'your name.', 'your logo.', 'your brand.'];
  const rot = $('#rot');
  let wi = 0;
  if (rot && !calm) {
    setInterval(() => {
      const cur = rot.querySelector('.rot-word');
      cur.classList.add('out');
      setTimeout(() => {
        wi = (wi + 1) % words.length;
        cur.textContent = words[wi];
        cur.style.color = wi % 2 ? 'var(--navy)' : '#fff';
        cur.classList.remove('out');
        cur.classList.add('in');
        void cur.offsetWidth;
        cur.classList.remove('in');
      }, 500);
    }, 2600);
  }

  // Floating products follow the pointer a little
  const stage = $('#stage');
  if (stage && !calm && matchMedia('(pointer:fine)').matches) {
    addEventListener('pointermove', e => {
      stage.style.setProperty('--mx', (e.clientX / innerWidth - .5) * 2);
      stage.style.setProperty('--my', (e.clientY / innerHeight - .5) * 2);
    }, { passive: true });
  }

  // Count-up prices
  const countUp = el => {
    const n = +el.dataset.n;
    if (calm || !n) return;
    const t0 = performance.now(), dur = 900;
    const step = t => {
      const p = Math.min(1, (t - t0) / dur);
      el.textContent = '$' + Math.round(n * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  // Scroll reveal
  const revealObs = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      en.target.classList.add('in');
      en.target.querySelectorAll('.num').forEach(countUp);
      revealObs.unobserve(en.target);
    });
  }, { threshold: .15, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach(el => revealObs.observe(el));

  // Tilt cards on hover (mouse only)
  if (!calm && matchMedia('(pointer:fine)').matches) {
    $$('.tilt').forEach(card => {
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5;
        const y = (e.clientY - r.top) / r.height - .5;
        card.style.setProperty('--ry', (x * 10) + 'deg');
        card.style.setProperty('--rx', (-y * 10) + 'deg');
      });
      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--ry', '0deg');
        card.style.setProperty('--rx', '0deg');
      });
    });
  }

  // Magic mug: heats up on hover, tap or keyboard; plays by itself on touch screens
  const magic = $('#magic');
  if (magic) {
    const toggle = () => magic.classList.toggle('hot');
    magic.addEventListener('mouseenter', () => magic.classList.add('hot'));
    magic.addEventListener('mouseleave', () => magic.classList.remove('hot'));
    magic.addEventListener('click', e => { if (e.pointerType !== 'mouse') toggle(); });
    magic.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
    if (!calm && !matchMedia('(hover:hover)').matches) {
      let timer = null;
      const magicObs = new IntersectionObserver(([en]) => {
        clearInterval(timer);
        if (en.isIntersecting) {
          setTimeout(() => magic.classList.add('hot'), 900);
          timer = setInterval(toggle, 3200);
        }
      }, { threshold: .6 });
      magicObs.observe(magic);
    }
  }

  // Showcase rail: native scroller with arrows, keys and gentle auto-advance
  const rail = $('#rail');
  if (rail) {
    const items = [...rail.children];
    const current = () => {
      const mid = rail.scrollLeft + rail.clientWidth / 2;
      let best = 0, d = Infinity;
      items.forEach((it, i) => {
        const c = it.offsetLeft - rail.offsetLeft + it.offsetWidth / 2, dd = Math.abs(c - mid);
        if (dd < d) { d = dd; best = i; }
      });
      return best;
    };
    const go = dir => {
      let i = current() + dir;
      if (i >= items.length) i = 0;
      if (i < 0) i = items.length - 1;
      const it = items[i];
      const left = it.offsetLeft - rail.offsetLeft - (rail.clientWidth - it.offsetWidth) / 2;
      rail.scrollTo({ left, behavior: calm ? 'auto' : 'smooth' });
    };
    $('#prev').addEventListener('click', () => go(-1));
    $('#next').addEventListener('click', () => go(1));
    rail.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    });
    let paused = false, seen = false;
    ['pointerenter', 'touchstart', 'focusin'].forEach(ev => rail.addEventListener(ev, () => { paused = true; }, { passive: true }));
    ['pointerleave', 'focusout'].forEach(ev => rail.addEventListener(ev, () => { paused = false; }));
    rail.addEventListener('touchend', () => setTimeout(() => { paused = false; }, 4000), { passive: true });
    const railObs = new IntersectionObserver(([en]) => { seen = en.isIntersecting; }, { threshold: .3 });
    railObs.observe(rail);
    if (!calm) setInterval(() => { if (seen && !paused && !document.hidden) go(1); }, 3000);
  }
}
