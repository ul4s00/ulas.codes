// Tek bir ışık var: tilkiyi de yazıyı da o aydınlatır. Ziyaretçi onu taşır, taşımazsa kendi gezinir.
(() => {
  const kok = document.documentElement;
  if (!kok.classList.contains('intro')) return;                       // hareket azaltılmış: sabit görüntü
  if (!window.gsap) return kok.classList.remove('intro');
  window.hazir = true;

  const fox = document.querySelector('.fox'), foto = fox.querySelector('img'), h1 = document.querySelector('h1');
  h1.setAttribute('aria-label', 'Yakında.');
  h1.innerHTML = [...'Yakında'].map(c => `<span class="harf" aria-hidden="true">${c}</span>`).join('') + '<span class="nokta" aria-hidden="true">.</span>';
  const harf = [...h1.querySelectorAll('.harf')], nokta = h1.querySelector('.nokta');

  // Işığın yeri ekran pikseli; l görünen, h hedef.
  const l = { x: 0, y: 0, r: 0, g: 0 }, h = { x: 0, y: 0 }, yazi = { k: 0 };
  let F, H, R;
  const olc = () => {
    F = fox.getBoundingClientRect(); const T = h1.getBoundingClientRect(), n = harf.length + 1;
    H = harf.map(e => ({ x: T.left + e.offsetLeft + e.offsetWidth / 2, y: T.top + T.height / 2 })); R = T.width * .42; H.T = T; H.n = n;
  };
  const tilki = (x, y) => ({ x: () => F.left + F.width * x, y: () => F.top + F.height * y });
  const yer = k => ({ x: () => H.T.left + H.T.width * k, y: () => H.T.top + H.T.height / 2 });
  olc(); h.x = l.x = tilki(.4635).x(); h.y = l.y = tilki(0, .503).y();

  const ciz = () => {
    const s = foto.style;
    s.setProperty('--lx', (l.x - F.left) / F.width * 100 + '%'); s.setProperty('--ly', (l.y - F.top) / F.height * 100 + '%');
    s.setProperty('--r', l.r); s.setProperty('--g', l.g);
    // Uzaktaki harf sis grisi, ışığa yakın harf beyaz ve hafif yukarıda.
    harf.forEach((e, i) => {
      const u = Math.hypot(l.x - H[i].x, l.y - H[i].y) / R, p = Math.exp(-u * u * 2), t = 1 - yazi.k * (1 - p), c = Math.round(112 + 143 * t);
      e.style.color = `rgb(${c},${c},${c})`; e._p = p;
      if (yazi.k) e.style.transform = `translateY(${(-.07 * p * yazi.k).toFixed(4)}em)`;
    });
  };

  const gez = gsap.timeline({ repeat: -1, paused: true, defaults: { ease: 'sine.inOut' } })
    .to(h, { ...yer(0), duration: 2.6 }).to(h, { ...yer(1), duration: 2.6 })
    .to(h, { ...tilki(.62, .62), duration: 2.8 }).to(h, { ...tilki(.32, .34), duration: 3.4 }).to(h, { ...tilki(.4635, .503), duration: 2.4 });
  const basla = () => gez.invalidate().restart();
  const don = gsap.delayedCall(3, basla).pause();
  const oynat = e => { gez.pause(); h.x = e.clientX; h.y = e.clientY; don.restart(true); };

  const tl = gsap.timeline({ id: 'yakinda', paused: true, onComplete() { addEventListener('pointermove', oynat, { passive: true }); addEventListener('pointerdown', oynat, { passive: true }); gsap.to(yazi, { k: 1, duration: 1.2, ease: 'sine.inOut' }); basla(); } });
  tl.to(l, { g: 11, r: 30, duration: 1.8, ease: 'power2.out' }, 0)
    .fromTo(harf, { yPercent: 45, opacity: 0, filter: 'blur(14px)' }, { yPercent: 0, opacity: 1, filter: 'blur(0px)', duration: .9, stagger: .085, ease: 'power3.out', clearProps: 'filter,transform,opacity' }, .35)
    .fromTo(nokta, { y: () => -H.T.height * 1.6, opacity: 0 }, { y: 0, duration: .75, ease: 'bounce.out' }, 1.45)
    .to(nokta, { opacity: 1, duration: .15 }, 1.45);

  addEventListener('resize', () => { olc(); if (!gez.paused()) basla(); });
  const git = () => {
    olc(); gsap.set(harf, { opacity: 0 }); gsap.set(nokta, { opacity: 0 }); ciz(); kok.classList.remove('intro');
    gsap.ticker.add((t, dt) => { const a = 1 - Math.exp(-dt / 160); l.x += (h.x - l.x) * a; l.y += (h.y - l.y) * a; ciz(); });
    tl.play();
  };
  foto.decode ? foto.decode().then(git, git) : git();
})();
