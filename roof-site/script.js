/* ============================================================
   APEXSHIELD ROOFING — JAVASCRIPT
   Animations, Interactions, Form Handling
   ============================================================ */

(function () {
  'use strict';

  /* ── NAV: Scroll Behavior ──────────────────────────────────── */
  const nav = document.getElementById('mainNav');
  const SCROLL_THRESHOLD = 80;

  function updateNav() {
    if (window.scrollY > SCROLL_THRESHOLD) {
      nav?.classList.add('scrolled');
    } else {
      nav?.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', updateNav, { passive: true });
  updateNav(); // Run on load


  /* ── NAV: Mobile Burger ────────────────────────────────────── */
  const burger = document.getElementById('navBurger');
  const mobileMenu = document.getElementById('mobileMenu');

  burger?.addEventListener('click', () => {
    burger.classList.toggle('open');
    mobileMenu?.classList.toggle('open');
  });

  // Close menu on outside click
  document.addEventListener('click', (e) => {
    if (burger && mobileMenu) {
      if (!burger.contains(e.target) && !mobileMenu.contains(e.target)) {
        burger.classList.remove('open');
        mobileMenu.classList.remove('open');
      }
    }
  });


  /* ── SCROLL-TRIGGERED ANIMATIONS ──────────────────────────── */
  const animateEls = document.querySelectorAll('[data-animate]');

  const observerOptions = {
    threshold: 0.12,
    rootMargin: '0px 0px -60px 0px',
  };

  const animObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        animObserver.unobserve(entry.target);
      }
    });
  }, observerOptions);

  animateEls.forEach((el) => animObserver.observe(el));


  /* ── COUNTER ANIMATION ─────────────────────────────────────── */
  const counters = document.querySelectorAll('.stat-number[data-count]');

  function animateCounter(el) {
    const target = parseInt(el.getAttribute('data-count'), 10);
    const duration = 1800;
    const start = performance.now();

    function step(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Easing: ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target).toLocaleString();
      if (progress < 1) requestAnimationFrame(step);
    }

    requestAnimationFrame(step);
  }

  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.3 }
  );

  counters.forEach((c) => counterObserver.observe(c));


  /* ── TESTIMONIAL CAROUSEL ──────────────────────────────────── */
  const track = document.getElementById('testimonialTrack');
  const prevBtn = document.getElementById('carouselPrev');
  const nextBtn = document.getElementById('carouselNext');
  const dotsContainer = document.getElementById('carouselDots');

  if (track) {
    const cards = Array.from(track.querySelectorAll('.testimonial-card'));
    let currentIndex = 0;
    let autoplayTimer = null;
    let cardsPerView = getCardsPerView();

    function getCardsPerView() {
      if (window.innerWidth < 600) return 1;
      if (window.innerWidth < 960) return 2;
      return 3;
    }

    const totalSlides = Math.ceil(cards.length / cardsPerView);

    // Build dots
    function buildDots() {
      if (!dotsContainer) return;
      dotsContainer.innerHTML = '';
      for (let i = 0; i < totalSlides; i++) {
        const dot = document.createElement('button');
        dot.className = 'carousel-dot' + (i === currentIndex ? ' active' : '');
        dot.setAttribute('aria-label', `Slide ${i + 1}`);
        dot.addEventListener('click', () => goTo(i));
        dotsContainer.appendChild(dot);
      }
    }

    function updateDots() {
      const dots = dotsContainer?.querySelectorAll('.carousel-dot');
      dots?.forEach((d, i) => d.classList.toggle('active', i === currentIndex));
    }

    function goTo(index) {
      currentIndex = ((index % totalSlides) + totalSlides) % totalSlides;
      const cardWidth = cards[0].offsetWidth + 24; // gap = 1.5rem = 24px
      track.style.transform = `translateX(-${currentIndex * cardWidth * cardsPerView}px)`;
      updateDots();
    }

    function next() { goTo(currentIndex + 1); }
    function prev() { goTo(currentIndex - 1); }

    function startAutoplay() {
      stopAutoplay();
      autoplayTimer = setInterval(next, 5000);
    }

    function stopAutoplay() {
      if (autoplayTimer) clearInterval(autoplayTimer);
    }

    nextBtn?.addEventListener('click', () => { next(); startAutoplay(); });
    prevBtn?.addEventListener('click', () => { prev(); startAutoplay(); });

    track.addEventListener('mouseenter', stopAutoplay);
    track.addEventListener('mouseleave', startAutoplay);

    // Touch/swipe support
    let touchStartX = 0;
    track.addEventListener('touchstart', (e) => { touchStartX = e.touches[0].clientX; }, { passive: true });
    track.addEventListener('touchend', (e) => {
      const diff = touchStartX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 40) {
        diff > 0 ? next() : prev();
        startAutoplay();
      }
    });

    // Resize handler
    window.addEventListener('resize', () => {
      const newCPV = getCardsPerView();
      if (newCPV !== cardsPerView) {
        cardsPerView = newCPV;
        currentIndex = 0;
        buildDots();
        goTo(0);
      }
    });

    buildDots();
    goTo(0);
    startAutoplay();
  }


  /* ── GALLERY LIGHTBOX ──────────────────────────────────────── */
  const galleryItems = document.querySelectorAll('.gallery-item');

  if (galleryItems.length) {
    // Create lightbox
    const lightbox = document.createElement('div');
    lightbox.id = 'lightbox';
    lightbox.style.cssText = `
      display: none;
      position: fixed;
      inset: 0;
      z-index: 9999;
      background: rgba(0,0,0,0.92);
      align-items: center;
      justify-content: center;
      cursor: pointer;
      padding: 2rem;
    `;
    lightbox.innerHTML = `
      <button id="lightboxClose" aria-label="Close" style="
        position:absolute; top:1.5rem; right:1.5rem;
        background:rgba(255,255,255,0.1); border:none; cursor:pointer;
        color:white; width:44px; height:44px; border-radius:50%;
        font-size:1.4rem; display:flex; align-items:center; justify-content:center;
        transition: background 0.2s;
      ">×</button>
      <img id="lightboxImg" src="" alt="" style="
        max-width:90vw; max-height:85vh; object-fit:contain;
        border-radius:4px; box-shadow: 0 20px 60px rgba(0,0,0,0.6);
        animation: lightboxIn 0.3s ease;
      " />
    `;
    document.body.appendChild(lightbox);

    // Lightbox animation
    const style = document.createElement('style');
    style.textContent = `
      @keyframes lightboxIn {
        from { opacity: 0; transform: scale(0.92); }
        to   { opacity: 1; transform: scale(1); }
      }
    `;
    document.head.appendChild(style);

    const lbImg = document.getElementById('lightboxImg');

    galleryItems.forEach((item) => {
      item.style.cursor = 'pointer';
      item.addEventListener('click', () => {
        const img = item.querySelector('img');
        lbImg.src = img.src.replace(/w=\d+/, 'w=1200');
        lbImg.alt = img.alt;
        lightbox.style.display = 'flex';
        document.body.style.overflow = 'hidden';
      });
    });

    function closeLightbox() {
      lightbox.style.display = 'none';
      document.body.style.overflow = '';
    }

    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox || e.target.id === 'lightboxClose') closeLightbox();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeLightbox();
    });
  }


  /* ── CONTACT FORM HANDLING ─────────────────────────────────── */
  const contactForm = document.getElementById('contactForm');
  const formSuccess = document.getElementById('formSuccess');
  const submitBtn = document.getElementById('submitBtn');

  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      // Basic validation
      const requiredFields = contactForm.querySelectorAll('[required]');
      let valid = true;

      requiredFields.forEach((field) => {
        field.classList.remove('error');
        if (!field.value.trim()) {
          field.classList.add('error');
          valid = false;
        }
        // Email validation
        if (field.type === 'email' && field.value) {
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailRegex.test(field.value)) {
            field.classList.add('error');
            valid = false;
          }
        }
      });

      if (!valid) {
        // Shake the form
        contactForm.style.animation = 'shake 0.4s ease';
        setTimeout(() => { contactForm.style.animation = ''; }, 400);
        const firstError = contactForm.querySelector('.error');
        firstError?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        firstError?.focus();
        return;
      }

      // Simulate submission
      const submitText = submitBtn.querySelector('.submit-text');
      const submitLoading = submitBtn.querySelector('.submit-loading');

      submitBtn.disabled = true;
      if (submitText) submitText.style.display = 'none';
      if (submitLoading) submitLoading.style.display = 'inline';
      submitBtn.style.opacity = '0.7';

      await new Promise((res) => setTimeout(res, 1500));

      // Show success
      contactForm.style.display = 'none';
      if (formSuccess) {
        formSuccess.style.display = 'block';
        formSuccess.style.animation = 'fadeInUp 0.5s ease both';
      }
    });

    // Real-time validation feedback
    contactForm.querySelectorAll('[required]').forEach((field) => {
      field.addEventListener('input', () => {
        if (field.value.trim()) field.classList.remove('error');
      });
    });
  }

  // Shake animation
  const shakeStyle = document.createElement('style');
  shakeStyle.textContent = `
    @keyframes shake {
      0%, 100% { transform: translateX(0); }
      20% { transform: translateX(-8px); }
      40% { transform: translateX(8px); }
      60% { transform: translateX(-5px); }
      80% { transform: translateX(5px); }
    }
  `;
  document.head.appendChild(shakeStyle);


  /* ── PROCESS STEP SEQUENTIAL ANIMATION ────────────────────── */
  const processSteps = document.querySelectorAll('.process-step');
  const processConnectors = document.querySelectorAll('.process__connector');

  if (processSteps.length) {
    const processObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const steps = entry.target.querySelectorAll('.process-step');
            const connectors = entry.target.querySelectorAll('.process__connector');

            steps.forEach((step, i) => {
              setTimeout(() => {
                step.style.opacity = '1';
                step.style.transform = 'translateY(0)';
              }, i * 180);
            });

            connectors.forEach((con, i) => {
              setTimeout(() => {
                con.style.opacity = '1';
                con.style.transform = 'scaleX(1)';
              }, i * 180 + 90);
            });

            processObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 }
    );

    const processSection = document.querySelector('.process__steps');
    if (processSection) {
      // Set initial state
      processSteps.forEach((step) => {
        step.style.opacity = '0';
        step.style.transform = 'translateY(20px)';
        step.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
      });
      processConnectors.forEach((con) => {
        con.style.opacity = '0';
        con.style.transform = 'scaleX(0)';
        con.style.transformOrigin = 'left center';
        con.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
      });

      processObserver.observe(processSection);
    }
  }


  /* ── SMOOTH SCROLL FOR ANCHOR LINKS ───────────────────────── */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href').slice(1);
      const target = document.getElementById(targetId);
      if (target) {
        e.preventDefault();
        const offset = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-height')) || 76;
        const top = target.getBoundingClientRect().top + window.scrollY - offset - 20;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });


  /* ── LAZY IMAGE PARALLAX ON HERO ───────────────────────────── */
  const heroImg = document.querySelector('.hero__img');

  if (heroImg) {
    window.addEventListener('scroll', () => {
      const scrolled = window.scrollY;
      if (scrolled < window.innerHeight) {
        heroImg.style.transform = `scale(1.08) translateY(${scrolled * 0.25}px)`;
      }
    }, { passive: true });
  }


  /* ── SERVICE CARD HOVER RIPPLE ─────────────────────────────── */
  document.querySelectorAll('.service-card').forEach((card) => {
    card.addEventListener('mouseenter', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--ripple-x', `${x}px`);
      card.style.setProperty('--ripple-y', `${y}px`);
    });
  });


  /* ── PHONE NUMBER COPY ON CLICK ────────────────────────────── */
  document.querySelectorAll('.nav__phone, .contact-info__phone').forEach((el) => {
    el.addEventListener('click', () => {
      // On mobile: tel: link handles it. On desktop: allow default
    });
  });


  /* ── ACTIVE NAV LINK HIGHLIGHTING ─────────────────────────── */
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav__link').forEach((link) => {
    const href = link.getAttribute('href');
    if (href === currentPath || (currentPath === '' && href === 'index.html')) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });


  /* ── TRUST BAR COUNTER TRIGGER ─────────────────────────────── */
  // Animate trust bar items on load
  const trustItems = document.querySelectorAll('.trust-item');
  trustItems.forEach((item, i) => {
    item.style.opacity = '0';
    item.style.transform = 'translateY(8px)';
    item.style.transition = `opacity 0.4s ease ${i * 0.08}s, transform 0.4s ease ${i * 0.08}s`;
    setTimeout(() => {
      item.style.opacity = '1';
      item.style.transform = 'translateY(0)';
    }, 300 + i * 80);
  });


  /* ── PAGE LOAD PROGRESS ────────────────────────────────────── */
  window.addEventListener('load', () => {
    document.body.classList.add('loaded');
  });


  /* ── AREA TAG HOVER EFFECT ─────────────────────────────────── */
  document.querySelectorAll('.area-tag').forEach((tag) => {
    tag.addEventListener('mouseenter', () => {
      tag.style.transform = 'scale(1.05)';
    });
    tag.addEventListener('mouseleave', () => {
      tag.style.transform = '';
    });
  });


  /* ── FOOTER ENTRANCE ANIMATION ─────────────────────────────── */
  const footerBrand = document.querySelector('.footer__brand');
  if (footerBrand) {
    const footerObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.querySelectorAll('.footer__brand, .footer__nav, .footer__contact').forEach((col, i) => {
              col.style.opacity = '0';
              col.style.transform = 'translateY(20px)';
              col.style.transition = `opacity 0.5s ease ${i * 0.1}s, transform 0.5s ease ${i * 0.1}s`;
              setTimeout(() => {
                col.style.opacity = '1';
                col.style.transform = 'translateY(0)';
              }, 50);
            });
            footerObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    const footerTop = document.querySelector('.footer__top');
    if (footerTop) footerObserver.observe(footerTop);
  }

})();
