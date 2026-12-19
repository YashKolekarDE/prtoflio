(() => {
  const doc = document.documentElement;
  doc.classList.add('js');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Starting lights intro (once per session) ---------- */
  const lights = document.getElementById('lights');
  const lightsText = document.getElementById('lightsText');
  const skipBtn = document.getElementById('lightsSkip');
  const pods = lights ? lights.querySelectorAll('.lights__pod') : [];
  const timers = [];
  let seen = false;
  try { seen = sessionStorage.getItem('lightsSeen') === '1'; } catch (e) { /* storage blocked */ }

  const finishIntro = () => {
    timers.forEach(clearTimeout);
    if (!lights) return;
    lights.classList.add('is-done');
    document.body.classList.remove('is-locked');
    try { sessionStorage.setItem('lightsSeen', '1'); } catch (e) { /* ignore */ }
  };

  if (lights && !reduceMotion && !seen) {
    document.body.classList.add('is-locked');
    pods.forEach((pod, i) => {
      timers.push(setTimeout(() => {
        pod.classList.add('is-on');
        lightsText.textContent = `${i + 1} / 5`;
      }, 500 + i * 650));
    });
    const outAt = 500 + pods.length * 650 + 400 + Math.random() * 600;
    timers.push(setTimeout(() => {
      pods.forEach(p => p.classList.remove('is-on'));
      lightsText.textContent = 'Lights out';
      lightsText.classList.add('is-go');
    }, outAt));
    timers.push(setTimeout(finishIntro, outAt + 750));
    skipBtn.addEventListener('click', finishIntro);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') finishIntro(); }, { once: true });
  } else if (lights) {
    lights.classList.add('is-done');
  }

  /* ---------- Mobile nav ---------- */
  const toggle = document.getElementById('navToggle');
  const navList = document.getElementById('navList');
  const setNav = open => {
    toggle.setAttribute('aria-expanded', String(open));
    navList.classList.toggle('is-open', open);
  };
  toggle.addEventListener('click', () => setNav(toggle.getAttribute('aria-expanded') !== 'true'));
  navList.addEventListener('click', e => { if (e.target.closest('a')) setNav(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setNav(false); });

  /* ---------- Scroll progress ---------- */
  const car = document.getElementById('progressCar');
  let ticking = false;
  const onScroll = () => {
    const max = doc.scrollHeight - window.innerHeight;
    car.style.setProperty('--p', max > 0 ? (window.scrollY / max).toFixed(4) : 0);
    ticking = false;
  };
  window.addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
  onScroll();

  /* ---------- Active section in nav ---------- */
  const links = [...navList.querySelectorAll('a[href^="#"]')];
  const sections = links.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  const navObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      links.forEach(a => a.removeAttribute('aria-current'));
      const active = links.find(a => a.getAttribute('href') === `#${entry.target.id}`);
      if (active) active.setAttribute('aria-current', 'true');
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(s => navObserver.observe(s));

  /* ---------- Reveal on scroll ---------- */
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-in');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

  /* ---------- Telemetry count-up ---------- */
  const telemetry = document.querySelector('.telemetry');
  const countUp = el => {
    const target = Number(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    if (reduceMotion) { el.textContent = target + suffix; return; }
    const start = performance.now();
    const dur = 1200;
    const step = now => {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if (telemetry) {
    const tObs = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) {
        telemetry.classList.add('is-live');
        telemetry.querySelectorAll('[data-count]').forEach(countUp);
        tObs.disconnect();
      }
    }, { threshold: 0.3 });
    tObs.observe(telemetry);
  }

  /* ---------- Footer year ---------- */
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
