document.addEventListener('DOMContentLoaded', () => {

  const STORAGE_KEYS = {
    profile: 'portfolio-admin-profile',
    portfolio: 'portfolio-admin-portfolio',
  };

  const API_URL = 'http://localhost:3000/api/data';

  function getStoredProfile() {
    try {
      const data = JSON.parse(localStorage.getItem(STORAGE_KEYS.profile) || 'null');
      return data || window.profileData;
    } catch {
      return window.profileData;
    }
  }

  function getStoredPortfolio() {
    try {
      const data = JSON.parse(localStorage.getItem(STORAGE_KEYS.portfolio) || 'null');
      return data || window.portfolioData;
    } catch {
      return window.portfolioData;
    }
  }

  function cacheToLocalStorage(data) {
    if (data.profile) {
      localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(data.profile));
    }
    if (Array.isArray(data.portfolio)) {
      localStorage.setItem(STORAGE_KEYS.portfolio, JSON.stringify(data.portfolio));
    }
  }

  async function refreshPortfolioData() {
    try {
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error('Request failed');
      const data = await response.json();
      window.profileData = data.profile;
      window.portfolioData = Array.isArray(data.portfolio) ? data.portfolio : [];
      cacheToLocalStorage(data);
    } catch {
      window.profileData = getStoredProfile();
      window.portfolioData = getStoredPortfolio();
    }
    renderProfile(window.profileData);
    renderPortfolio(window.portfolioData);
  }

  /* ==========================================================
     1. STICKY NAVBAR ON SCROLL
  ========================================================== */
  const navbar = document.getElementById('navbar');
  const backToTop = document.getElementById('backToTop');

  const handleScroll = () => {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
      backToTop.classList.add('show');
    } else {
      navbar.classList.remove('scrolled');
      backToTop.classList.remove('show');
    }
    updateActiveLink();
  };

  window.addEventListener('scroll', handleScroll);

  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ==========================================================
     2. MOBILE NAV TOGGLE
  ========================================================== */
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('navMenu');

  navToggle.addEventListener('click', () => {
    const isOpen = navMenu.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
    navToggle.classList.toggle('is-active', isOpen);
  });

  document.querySelectorAll('.navbar__link').forEach(link => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });

  /* ==========================================================
     3. ACTIVE LINK HIGHLIGHT ON SCROLL
  ========================================================== */
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.navbar__link');

  function updateActiveLink() {
    if (!navbar || !sections.length || !navLinks.length) return;
    const scrollPos = window.scrollY + navbar.offsetHeight + 10;

    let currentId = sections[0] ? sections[0].id : '';
    sections.forEach(section => {
      if (scrollPos >= section.offsetTop) {
        currentId = section.id;
      }
    });

    navLinks.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === `#${currentId}`);
    });
  }

  /* ==========================================================
     4. TYPEWRITER EFFECT (vanilla JS, no libraries)
  ========================================================== */
  const typedEl = document.getElementById('typedText');
  const words = ['Full Stack Web Developer', 'GRAPHICS DESIGNER'];

  const TYPE_SPEED = 110;
  const DELETE_SPEED = 60;
  const PAUSE_AFTER_TYPE = 1400;
  const PAUSE_AFTER_DELETE = 400;

  let wordIndex = 0;
  let charIndex = 0;
  let isDeleting = false;

  function typeLoop() {
    const currentWord = words[wordIndex];

    if (!isDeleting) {
      charIndex++;
      typedEl.textContent = currentWord.slice(0, charIndex);

      if (charIndex === currentWord.length) {
        isDeleting = true;
        setTimeout(typeLoop, PAUSE_AFTER_TYPE);
        return;
      }
      setTimeout(typeLoop, TYPE_SPEED);
    } else {
      charIndex--;
      typedEl.textContent = currentWord.slice(0, charIndex);

      if (charIndex === 0) {
        isDeleting = false;
        wordIndex = (wordIndex + 1) % words.length;
        setTimeout(typeLoop, PAUSE_AFTER_DELETE);
        return;
      }
      setTimeout(typeLoop, DELETE_SPEED);
    }
  }

  typeLoop();

  /* ==========================================================
     5. ANIMATED SKILL BARS (triggers when About section is visible)
  ========================================================== */
  let skillFills = document.querySelectorAll('.skill__fill');

  const skillObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const percent = el.getAttribute('data-percent');
        el.style.width = percent + '%';
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.4 });

  skillFills.forEach(fill => skillObserver.observe(fill));

  /* ==========================================================
     6. PROFILE — RENDER FROM DATA
  ========================================================== */
  function renderProfile(data) {
    const img = document.querySelector('[data-testid="about-image"]');
    if (img) img.src = data.image;

    const role = document.querySelector('.about__role');
    if (role) role.textContent = data.role;

    const text = document.querySelector('[data-testid="about-text"]');
    if (text) text.innerHTML = data.bio;

    const skillsContainer = document.querySelector('[data-testid="skills-list"]');
    if (skillsContainer) {
      skillsContainer.innerHTML = data.skills.map(s => `
        <div class="skill">
          <div class="skill__track">
            <div class="skill__fill" data-percent="${s.percent}">
              <span class="skill__label">${s.label}</span>
              <span class="skill__percent">${s.percent}%</span>
            </div>
          </div>
        </div>
      `).join('');
    }

    skillFills = document.querySelectorAll('.skill__fill');
    skillFills.forEach(fill => skillObserver.observe(fill));
  }

  refreshPortfolioData();

  window.addEventListener('storage', refreshPortfolioData);

  /* ==========================================================
     7. PORTFOLIO — DATA, RENDER, FILTER & PREVIEW
  ========================================================== */
  const portfolioGrid = document.getElementById('portfolioGrid');
  const portfolioModal = document.getElementById('portfolioModal');
  const portfolioModalImage = document.getElementById('portfolioModalImage');
  const portfolioModalTitle = document.getElementById('portfolioModalTitle');
  const portfolioModalText = document.getElementById('portfolioModalText');
  const portfolioModalLink = document.getElementById('portfolioModalLink');

  function openPortfolioModal(item) {
    portfolioModalImage.src = item.image;
    portfolioModalImage.alt = item.title;
    portfolioModalTitle.textContent = item.title;
    portfolioModalText.textContent = item.description;
    portfolioModalLink.href = item.link || '#';
    portfolioModalLink.style.display = item.link ? 'inline-flex' : 'none';
    portfolioModal.classList.add('open');
    portfolioModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closePortfolioModal() {
    portfolioModal.classList.remove('open');
    portfolioModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function renderPortfolio(items) {
    portfolioGrid.innerHTML = items.map((item, i) => `
      <figure class="portfolio-item" style="animation-delay:${i * 60}ms" data-category="${item.category}" data-title="${item.title}" data-description="${item.description}" data-image="${item.image}" data-link="${item.link}">
        <img src="${item.image}" alt="${item.title}">
        <figcaption class="portfolio-item__overlay">
          <h3 class="portfolio-item__title">${item.title}</h3>
          <div class="portfolio-item__actions">
            <a href="${item.link}" class="portfolio-item__link" target="_blank" rel="noopener noreferrer" aria-label="View project" data-action="link">
              <svg viewBox="0 0 24 24"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
            </a>
            <button class="portfolio-item__zoom" type="button" aria-label="View image" data-action="zoom">
              <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
            </button>
          </div>
        </figcaption>
      </figure>
    `).join('');
  }

  portfolioGrid.addEventListener('click', (event) => {
    const card = event.target.closest('.portfolio-item');
    const linkButton = event.target.closest('.portfolio-item__link');
    const zoomButton = event.target.closest('.portfolio-item__zoom');

    if (linkButton) {
      event.stopPropagation();
      return;
    }

    if (zoomButton) {
      event.stopPropagation();
      openPortfolioModal({
        title: card.dataset.title,
        description: card.dataset.description,
        image: card.dataset.image,
        link: card.dataset.link,
      });
      return;
    }

    if (card) {
      openPortfolioModal({
        title: card.dataset.title,
        description: card.dataset.description,
        image: card.dataset.image,
        link: card.dataset.link,
      });
    }
  });

  document.querySelectorAll('[data-close-modal]').forEach((el) => {
    el.addEventListener('click', closePortfolioModal);
  });

  portfolioModal.addEventListener('click', (event) => {
    if (event.target === portfolioModal) {
      closePortfolioModal();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && portfolioModal.classList.contains('open')) {
      closePortfolioModal();
    }
  });

  /* ==========================================================
     7b. CERTIFICATE MODAL (reuses portfolio modal)
  ========================================================== */
  const blogGrid = document.querySelector('[data-testid="blog-grid"]');

  blogGrid.addEventListener('click', (event) => {
    const link = event.target.closest('.blog-card__link');
    if (!link) return;
    event.preventDefault();

    const card = link.closest('.blog-card');
    if (!card) return;

    const img = card.querySelector('img');
    const title = card.querySelector('h3');
    const meta = card.querySelector('.blog-card__meta');

    openPortfolioModal({
      image: img ? img.src : '',
      title: title ? title.textContent : '',
      description: meta ? meta.textContent : '',
      link: link.href,
    });
  });

  const filterButtons = document.querySelectorAll('.filter-btn');

  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      filterButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.getAttribute('data-filter');
      const filtered = filter === 'all'
        ? window.portfolioData
        : window.portfolioData.filter(item => item.category === filter);

      renderPortfolio(filtered);
    });
  });

  renderPortfolio(window.portfolioData);

  /* ==========================================================
     8. TESTIMONIAL SLIDER (auto-rotates + dot navigation)
  ========================================================== */
  const slides = document.querySelectorAll('.testimonial-slide');
  const dots = document.querySelectorAll('.testimonial-dots .dot');
  let currentSlide = 0;
  let sliderInterval = null;

  function goToSlide(index) {
    slides.forEach((slide, i) => slide.classList.toggle('active', i === index));
    dots.forEach((dot, i) => dot.classList.toggle('active', i === index));
    currentSlide = index;
  }

  function nextSlide() {
    goToSlide((currentSlide + 1) % slides.length);
  }

  function startAutoRotate() {
    sliderInterval = setInterval(nextSlide, 5000);
  }

  function stopAutoRotate() {
    clearInterval(sliderInterval);
  }

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
      goToSlide(i);
      stopAutoRotate();
      startAutoRotate();
    });
  });

  if (slides.length) startAutoRotate();

  /* ==========================================================
     9. STATS COUNTER (count up when scrolled into view)
  ========================================================== */
  const statNumbers = document.querySelectorAll('.stat__number');

  function animateCount(el) {
    const target = parseInt(el.getAttribute('data-count'), 10);
    const duration = 1600;
    const start = performance.now();

    function step(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target).toLocaleString();
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = target.toLocaleString();
      }
    }
    requestAnimationFrame(step);
  }

  const statsObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCount(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  statNumbers.forEach(num => statsObserver.observe(num));

  /* ==========================================================
      10. CONTACT FORM (EmailJS)
  ========================================================== */
  emailjs.init('YOUR_PUBLIC_KEY');

  const contactForm = document.getElementById('contactForm');
  const contactSuccess = document.getElementById('contactSuccess');

  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!contactForm.checkValidity()) {
      contactForm.reportValidity();
      return;
    }

    const btn = contactForm.querySelector('button[type="submit"]');
    btn.textContent = 'Sending...';
    btn.disabled = true;

    emailjs.sendForm('YOUR_SERVICE_ID', 'YOUR_TEMPLATE_ID', contactForm)
      .then(() => {
        contactSuccess.textContent = 'Thanks! Your message has been sent.';
        contactSuccess.hidden = false;
        contactForm.reset();
      })
      .catch(() => {
        contactSuccess.textContent = 'Something went wrong. Please try again.';
        contactSuccess.hidden = false;
      })
      .finally(() => {
        btn.textContent = 'Submit';
        btn.disabled = false;
        setTimeout(() => { contactSuccess.hidden = true; }, 4000);
      });
  });

  /* ==========================================================
     11. FOOTER YEAR
  ========================================================== */
  document.getElementById('year').textContent = new Date().getFullYear();

  /* ==========================================================
     12. INTERACTIVE UI — PROGRESS BAR, REVEAL, TILT, RIPPLE, PARALLAX
  ========================================================== */
  const scrollProgress = document.getElementById('scrollProgress');
  const updateScrollProgress = () => {
    const total = document.documentElement.scrollHeight - window.innerHeight;
    scrollProgress.style.width = (total > 0 ? (window.scrollY / total) * 100 : 0) + '%';
  };
  window.addEventListener('scroll', updateScrollProgress, { passive: true });
  updateScrollProgress();

  const revealTargets = document.querySelectorAll(
    '.section-title, .service-card, .stat, .blog-card, .contact-card, .about__image, .about__content'
  );
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealTargets.forEach(el => {
    el.setAttribute('data-reveal', '');
    const siblings = [...el.parentElement.children].filter(s => s.hasAttribute('data-reveal'));
    el.style.setProperty('--reveal-delay', `${((siblings.indexOf(el) % 3) * 0.1).toFixed(2)}s`);
    revealObserver.observe(el);
  });

  portfolioGrid.addEventListener('mousemove', (e) => {
    const card = e.target.closest('.portfolio-item');
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `perspective(700px) rotateX(${(-py * 7).toFixed(2)}deg) rotateY(${(px * 7).toFixed(2)}deg)`;
  });
  portfolioGrid.addEventListener('mouseleave', () => {
    portfolioGrid.querySelectorAll('.portfolio-item').forEach(card => {
      card.style.transform = '';
    });
  });

  document.querySelectorAll('.service-card, .blog-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    });
  });

  document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const rect = btn.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const ripple = document.createElement('span');
      ripple.className = 'ripple';
      ripple.style.width = ripple.style.height = `${size}px`;
      ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
      ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
      ripple.style.background = btn.classList.contains('btn--primary')
        ? 'rgba(255, 255, 255, 0.35)'
        : 'rgba(0, 0, 0, 0.1)';
      btn.appendChild(ripple);
      setTimeout(() => ripple.remove(), 650);
    });
  });

  const heroSection = document.getElementById('home');
  const heroImage = document.querySelector('.hero__image');
  heroSection.addEventListener('mousemove', (e) => {
    const x = e.clientX / window.innerWidth - 0.5;
    const y = e.clientY / window.innerHeight - 0.5;
    heroImage.style.transform = `scale(1.08) translate(${(x * -20).toFixed(1)}px, ${(y * -14).toFixed(1)}px)`;
  });
  heroSection.addEventListener('mouseleave', () => {
    heroImage.style.transform = '';
  });

});
