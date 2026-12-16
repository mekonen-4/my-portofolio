(() => {
  const pageLoader = document.createElement('div');
  pageLoader.className = 'page-loader';
  pageLoader.setAttribute('role', 'status');
  pageLoader.setAttribute('aria-live', 'polite');
  pageLoader.setAttribute('aria-label', 'Loading portfolio');
  pageLoader.innerHTML = '<div class="page-loader__card"><span class="page-loader__spinner" aria-hidden="true"></span><span class="page-loader__brand">MEKONEN</span><span class="page-loader__message">Loading portfolio</span><span class="page-loader__track" aria-hidden="true"><span></span></span></div>';
  document.body.append(pageLoader);

  const showPageLoader = () => {
    pageLoader.classList.remove('is-dismissing');
    pageLoader.setAttribute('aria-hidden', 'false');
  };
  const hidePageLoader = () => {
    pageLoader.classList.add('is-dismissing');
    pageLoader.setAttribute('aria-hidden', 'true');
  };
  window.addEventListener('load', () => window.setTimeout(hidePageLoader, 220), { once: true });
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) hidePageLoader();
  });
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target === '_blank' || link.hasAttribute('download')) return;
    const destination = new URL(link.href, window.location.href);
    if (destination.origin === window.location.origin && destination.pathname !== window.location.pathname) showPageLoader();
  });

  const year = String(new Date().getFullYear());
  document.querySelectorAll('[data-current-year]').forEach((element) => { element.textContent = year; });

  const header = document.querySelector('.site-header');
  const navToggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('#main-navigation');
  const progress = document.querySelector('.scroll-progress');
  const backToTop = document.querySelector('.back-to-top');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const canvas = document.querySelector('#neural-bg');
  const context = canvas?.getContext('2d');
  if (canvas && context) {
    let nodes = [];
    let frame = 0;
    let width = 0;
    let height = 0;
    const resizeCanvas = () => {
      window.cancelAnimationFrame(frame);
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      const count = width < 700 ? 28 : 58;
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - .5) * .32,
        vy: (Math.random() - .5) * .32,
        radius: Math.random() * 1.5 + .6,
      }));
      drawNetwork(!reduceMotion);
    };
    const drawNetwork = (animate) => {
      context.clearRect(0, 0, width, height);
      nodes.forEach((node, index) => {
        if (animate) {
          node.x += node.vx;
          node.y += node.vy;
          if (node.x < 0 || node.x > width) node.vx *= -1;
          if (node.y < 0 || node.y > height) node.vy *= -1;
        }
        context.beginPath();
        context.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
        context.fillStyle = index % 5 === 0 ? '#ff00ff' : '#00ffff';
        context.fill();
        for (let other = index + 1; other < nodes.length; other += 1) {
          const dx = node.x - nodes[other].x;
          const dy = node.y - nodes[other].y;
          const distance = Math.hypot(dx, dy);
          if (distance < 135) {
            context.beginPath();
            context.moveTo(node.x, node.y);
            context.lineTo(nodes[other].x, nodes[other].y);
            context.strokeStyle = `rgba(0,255,255,${(1 - distance / 135) * .32})`;
            context.lineWidth = .7;
            context.stroke();
          }
        }
      });
      if (animate && !document.hidden) frame = window.requestAnimationFrame(() => drawNetwork(true));
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas, { passive: true });
    document.addEventListener('visibilitychange', () => {
      window.cancelAnimationFrame(frame);
      if (document.hidden) drawNetwork(false);
      else if (!reduceMotion) drawNetwork(true);
    });
  }

  function closeMenu() {
    header?.classList.remove('nav-open');
    navToggle?.setAttribute('aria-expanded', 'false');
    navToggle?.setAttribute('aria-label', 'Open navigation');
  }

  navToggle?.addEventListener('click', () => {
    const isOpen = header.classList.toggle('nav-open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
    navToggle.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
  });
  nav?.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeMenu(); });

  function updateScrollUI() {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const amount = scrollable > 0 ? window.scrollY / scrollable : 0;
    if (progress) progress.style.transform = `scaleX(${amount})`;
    header?.classList.toggle('is-scrolled', window.scrollY > 12);
    backToTop?.classList.toggle('is-visible', window.scrollY > 400);
  }
  window.addEventListener('scroll', updateScrollUI, { passive: true });
  window.addEventListener('resize', updateScrollUI);
  updateScrollUI();
  backToTop?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));

  const revealObserver = 'IntersectionObserver' in window && !reduceMotion
    ? new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 })
    : null;
  window.observeReveals = (scope = document) => {
    const revealItems = scope.querySelectorAll('.reveal:not(.is-revealed)');
    revealItems.forEach((item, index) => {
      item.style.setProperty('--reveal-delay', `${(index % 3) * 80}ms`);
      if (revealObserver) revealObserver.observe(item);
      else item.classList.add('is-revealed');
    });
  };
  window.observeReveals();

  const typed = document.querySelector('[data-typed-roles]');
  if (typed) {
    const roles = typed.dataset.typedRoles.split('|').filter(Boolean);
    if (reduceMotion || roles.length < 2) {
      typed.textContent = roles[0] || typed.textContent;
    } else {
      let roleIndex = 0;
      let charIndex = roles[0].length;
      let deleting = false;
      typed.textContent = roles[0];
      const typeNext = () => {
        const role = roles[roleIndex];
        charIndex += deleting ? -1 : 1;
        typed.textContent = role.slice(0, charIndex);
        let delay = deleting ? 48 : 85;
        if (!deleting && charIndex >= role.length) { deleting = true; delay = 1500; }
        else if (deleting && charIndex <= 0) { deleting = false; roleIndex = (roleIndex + 1) % roles.length; delay = 350; }
        window.setTimeout(typeNext, delay);
      };
      window.setTimeout(typeNext, 1800);
    }
  }

  window.enableCardTilt = (scope = document) => {
    if (reduceMotion || !window.matchMedia('(pointer: fine)').matches) return;
    scope.querySelectorAll('.project-card:not([data-motion-ready]), .skill-card:not([data-motion-ready])').forEach((card) => {
      card.dataset.motionReady = 'true';
      card.addEventListener('pointermove', (event) => {
        const bounds = card.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width - .5;
        const y = (event.clientY - bounds.top) / bounds.height - .5;
        card.style.setProperty('--pointer-x', `${event.clientX - bounds.left}px`);
        card.style.setProperty('--pointer-y', `${event.clientY - bounds.top}px`);
        card.style.setProperty('--tilt-x', `${(x * 5).toFixed(2)}deg`);
        card.style.setProperty('--tilt-y', `${(-y * 5).toFixed(2)}deg`);
        card.classList.add('is-tilting');
      });
      card.addEventListener('pointerleave', () => {
        card.style.removeProperty('--pointer-x');
        card.style.removeProperty('--pointer-y');
        card.style.removeProperty('--tilt-x');
        card.style.removeProperty('--tilt-y');
        card.classList.remove('is-tilting');
      });
    });
  };
  window.enableCardTilt();

  document.querySelectorAll('.button').forEach((button) => {
    button.addEventListener('pointerdown', (event) => {
      const bounds = button.getBoundingClientRect();
      const ripple = document.createElement('span');
      ripple.className = 'button-ripple';
      ripple.style.left = `${event.clientX - bounds.left}px`;
      ripple.style.top = `${event.clientY - bounds.top}px`;
      button.appendChild(ripple);
      ripple.addEventListener('animationend', () => ripple.remove(), { once: true });
    });
  });

  const contactForm = document.querySelector('#contactForm');
  contactForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!contactForm.reportValidity()) return;
    const fields = new FormData(contactForm);
    const name = String(fields.get('name') || '').trim();
    const email = String(fields.get('email') || '').trim();
    const subject = String(fields.get('subject') || '').trim();
    const message = String(fields.get('message') || '').trim();
    const body = `From: ${name} (${email})\n\n${message}`;
    const mailto = `mailto:mekonengebreslassie88@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    const status = document.querySelector('#contactStatus');
    const submitButton = contactForm.querySelector('[type="submit"]');
    if (status) status.textContent = 'Opening your email application. Review the message there and send it when ready.';
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.classList.add('is-loading');
      submitButton.setAttribute('aria-busy', 'true');
      submitButton.textContent = 'Opening email…';
      window.setTimeout(() => {
        submitButton.disabled = false;
        submitButton.classList.remove('is-loading');
        submitButton.removeAttribute('aria-busy');
        submitButton.textContent = 'Prepare Email';
      }, 1800);
    }
    window.location.href = mailto;
  });
})();
