(() => {
  'use strict';

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const header = $('.site-header');
  const progressBar = $('#progressBar');
  const menuToggle = $('#menuToggle');
  const nav = $('#siteNav');
  const pointerGlow = $('#pointerGlow');

  function updateScrollUI() {
    const scrollTop = window.scrollY;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    progressBar.style.width = `${maxScroll > 0 ? (scrollTop / maxScroll) * 100 : 0}%`;
    header.classList.toggle('scrolled', scrollTop > 24);
  }
  updateScrollUI();
  window.addEventListener('scroll', updateScrollUI, { passive: true });

  menuToggle.addEventListener('click', () => {
    const open = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!open));
    menuToggle.setAttribute('aria-label', open ? 'Open navigation' : 'Close navigation');
    nav.classList.toggle('open', !open);
    document.body.classList.toggle('menu-open', !open);
  });
  $$('#siteNav a').forEach(link => link.addEventListener('click', () => {
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open navigation');
    nav.classList.remove('open');
    document.body.classList.remove('menu-open');
  }));

  if (!reduceMotion && matchMedia('(pointer:fine)').matches) {
    window.addEventListener('pointermove', event => {
      pointerGlow.style.opacity = '1';
      pointerGlow.style.left = `${event.clientX}px`;
      pointerGlow.style.top = `${event.clientY}px`;
    }, { passive: true });

    $$('.magnetic').forEach(el => {
      el.addEventListener('pointermove', event => {
        const rect = el.getBoundingClientRect();
        const x = (event.clientX - rect.left - rect.width / 2) * 0.14;
        const y = (event.clientY - rect.top - rect.height / 2) * 0.18;
        el.style.transform = `translate(${x}px, ${y}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.13, rootMargin: '0px 0px -6% 0px' });
    reveals.forEach(el => observer.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('visible'));
  }

  const outputs = ['MUSIC', 'LOCAL AI', 'B HEARD NETWORK', 'MASSIVE MAGNETICS', 'MOVEMENT'];
  const rotatingOutput = $('#rotatingOutput');
  let outputIndex = 0;
  if (!reduceMotion) {
    setInterval(() => {
      outputIndex = (outputIndex + 1) % outputs.length;
      rotatingOutput.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'ease-out' });
      rotatingOutput.textContent = outputs[outputIndex];
    }, 2200);
  }

  const loadSpotify = $('#loadSpotify');
  loadSpotify.addEventListener('click', () => {
    const player = $('#musicPlayer');
    const iframe = document.createElement('iframe');
    iframe.title = 'IAMBANDOBANDZ on Spotify';
    iframe.loading = 'lazy';
    iframe.allow = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
    iframe.src = 'https://open.spotify.com/embed/artist/51W2sGVZDY4QdvlpMrkxtC?utm_source=generator&theme=0';
    player.appendChild(iframe);
  }, { once: true });

  const dialog = $('#videoDialog');
  const frame = $('#videoFrame');
  const closeVideo = $('#closeVideo');
  $$('[data-video]').forEach(button => button.addEventListener('click', () => {
    const videoId = button.dataset.video;
    frame.innerHTML = `<iframe title="IAMBANDOBANDZ official music video" src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?autoplay=1&rel=0" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
  }));
  function closeDialog() {
    frame.innerHTML = '';
    if (typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
  }
  closeVideo.addEventListener('click', closeDialog);
  dialog.addEventListener('click', event => { if (event.target === dialog) closeDialog(); });
  dialog.addEventListener('close', () => { frame.innerHTML = ''; });

  const copyButton = $('#copyEmail');
  copyButton.addEventListener('click', async () => {
    const email = copyButton.dataset.email;
    try {
      await navigator.clipboard.writeText(email);
      copyButton.textContent = 'Copied';
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = email;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      textarea.remove();
      copyButton.textContent = 'Copied';
    }
    setTimeout(() => { copyButton.textContent = 'Copy email'; }, 1800);
  });


  $('#year').textContent = new Date().getFullYear();

  const canvas = $('#signalCanvas');
  const ctx = canvas.getContext?.('2d');
  if (ctx && !reduceMotion) {
    let width = 0;
    let height = 0;
    let dpr = 1;
    let points = [];
    let frameId;

    function resizeCanvas() {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.floor(rect.width);
      height = Math.floor(rect.height);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(52, Math.max(24, Math.floor(width / 24)));
      points = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - .5) * .16,
        vy: (Math.random() - .5) * .16,
        r: Math.random() * 1.3 + .35
      }));
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < points.length; i += 1) {
        const p = points[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;
        ctx.beginPath();
        ctx.fillStyle = i % 6 === 0 ? 'rgba(183,255,40,.65)' : 'rgba(143,92,255,.45)';
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        for (let j = i + 1; j < points.length; j += 1) {
          const q = points[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const distance = Math.hypot(dx, dy);
          if (distance < 150) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(143,92,255,${(1 - distance / 150) * .15})`;
            ctx.lineWidth = .6;
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }
      }
      frameId = requestAnimationFrame(draw);
    }
    resizeCanvas();
    draw();
    window.addEventListener('resize', () => {
      cancelAnimationFrame(frameId);
      resizeCanvas();
      draw();
    });
  }
})();
