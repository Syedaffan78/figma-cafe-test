document.addEventListener('DOMContentLoaded', () => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const loader = document.getElementById('page-loader');
  const curtain = document.getElementById('page-curtain');

  // 1. Short Cup Loader
  if (loader) {
    if (prefersReduced) {
      loader.remove();
    } else {
      setTimeout(() => {
        loader.classList.add('is-done');
        setTimeout(() => {
          loader.style.display = 'none';
        }, 650);
      }, 420);
    }
  }

  // 2. Page Transitions (internal .html links)
  if (curtain && !prefersReduced) {
    document.querySelectorAll('a[href]').forEach((link) => {
      const href = link.getAttribute('href') || '';
      if (
        !href ||
        href.startsWith('#') ||
        href.startsWith('mailto:') ||
        href.startsWith('http') ||
        link.target === '_blank'
      ) {
        return;
      }
      link.addEventListener('click', (e) => {
        e.preventDefault();
        curtain.classList.add('is-entering');
        setTimeout(() => {
          window.location.href = href;
        }, 420);
      });
    });
  }

  // 3. Existing Interactive Features (Menu tabs, Newsletter, Contact, Login)
  const categoryButtons = document.querySelectorAll('[data-category-target]');
  categoryButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      categoryButtons.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      const targetId = btn.getAttribute('data-category-target');
      const targetEl = targetId ? document.getElementById(targetId) : null;
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
      }
    });
  });

  const newsletterForm = document.getElementById('newsletter-form');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = newsletterForm.querySelector('input[type="email"]');
      const feedback = document.getElementById('newsletter-feedback');
      if (feedback) {
        const email = input && input.value.trim();
        feedback.textContent = email
          ? `Thanks! We’ve added ${email} to our morning note list.`
          : 'Please enter your email address first.';
      }
      if (input && input.value.trim()) {
        input.value = '';
      }
    });
  }

  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const feedback = document.getElementById('contact-feedback');
      if (feedback) {
        feedback.textContent =
          'Thank you for saying hello! We’ll get back to you within two working days.';
      }
      contactForm.reset();
    });
  }

  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const emailInput = document.getElementById('login-email');
      const feedback = document.getElementById('login-feedback');
      if (feedback) {
        const email = emailInput && emailInput.value.trim();
        feedback.textContent = email
          ? `Welcome back, ${email}! Redirecting to Roast & Crumb...`
          : 'Please enter your email and password.';
      }
      if (emailInput && emailInput.value.trim()) {
        setTimeout(() => {
          window.location.href = 'index.html';
        }, 700);
      }
    });
  }

  // Stop here if reduced motion is preferred or GSAP failed to load
  if (prefersReduced || typeof window.gsap === 'undefined') {
    return;
  }

  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  if (ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
  }

  // 4. Lenis Smooth Scroll
  if (typeof window.Lenis !== 'undefined') {
    const lenis = new window.Lenis({
      lerp: 0.09,
      smoothWheel: true,
    });
    if (ScrollTrigger) {
      lenis.on('scroll', ScrollTrigger.update);
    }
    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);
  }

  // 5. Custom Desktop Cursor + Magnetic Buttons
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (isFinePointer) {
    document.body.classList.add('has-custom-cursor');
    const dot = document.createElement('div');
    dot.className = 'custom-cursor-dot';
    const ring = document.createElement('div');
    ring.className = 'custom-cursor-ring';
    document.body.appendChild(dot);
    document.body.appendChild(ring);

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;

    window.addEventListener(
      'mousemove',
      (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        dot.style.transform = `translate3d(${mouseX - 4}px, ${mouseY - 4}px, 0)`;
      },
      { passive: true }
    );

    const renderCursor = () => {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      const offset = ring.classList.contains('is-hovering') ? 26 : 17;
      ring.style.transform = `translate3d(${ringX - offset}px, ${ringY - offset}px, 0)`;
      requestAnimationFrame(renderCursor);
    };
    requestAnimationFrame(renderCursor);

    document.querySelectorAll('a, button, [data-magnetic], .img-zoom-wrap').forEach((el) => {
      el.addEventListener('mouseenter', () => ring.classList.add('is-hovering'));
      el.addEventListener('mouseleave', () => ring.classList.remove('is-hovering'));
    });

    // Magnetic buttons & sticker
    document.querySelectorAll('[data-magnetic]').forEach((el) => {
      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const dx = e.clientX - (rect.left + rect.width / 2);
        const dy = e.clientY - (rect.top + rect.height / 2);
        gsap.to(el, {
          x: dx * 0.25,
          y: dy * 0.25,
          duration: 0.35,
          ease: 'power2.out',
        });
      });
      el.addEventListener('mouseleave', () => {
        gsap.to(el, {
          x: 0,
          y: 0,
          duration: 0.5,
          ease: 'elastic.out(1, 0.5)',
        });
      });
    });
  }

  // 6. Line-by-line Split Text Reveals
  document.querySelectorAll('[data-split-lines]').forEach((heading) => {
    const rawHtml = heading.innerHTML;
    const lines = rawHtml.split(/<br\s*\/?>/i).map((l) => l.trim()).filter(Boolean);
    if (!lines.length) return;
    heading.innerHTML = lines
      .map(
        (line) =>
          `<span class="split-line-mask"><span class="split-line-inner">${line}</span></span>`
      )
      .join('');

    const inners = heading.querySelectorAll('.split-line-inner');
    gsap.from(inners, {
      yPercent: 110,
      opacity: 0,
      duration: 0.85,
      stagger: 0.1,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: heading,
        start: 'top 86%',
        once: true,
      },
    });
  });

  // 7. Generic Transform + Opacity Reveals
  document.querySelectorAll('[data-reveal]').forEach((el) => {
    gsap.from(el, {
      y: 26,
      opacity: 0,
      duration: 0.75,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 88%',
        once: true,
      },
    });
  });

  // 8. Clip-Path & Mask Photo Reveals
  document.querySelectorAll('[data-clip-reveal]').forEach((wrap) => {
    const img = wrap.querySelector('img');
    gsap.fromTo(
      wrap,
      { clipPath: 'inset(14% 0% 14% 0%)', opacity: 0.3 },
      {
        clipPath: 'inset(0% 0% 0% 0%)',
        opacity: 1,
        duration: 1.0,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: wrap,
          start: 'top 85%',
          once: true,
        },
      }
    );
    if (img) {
      gsap.fromTo(
        img,
        { scale: 1.08 },
        {
          scale: 1,
          duration: 1.15,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: wrap,
            start: 'top 85%',
            once: true,
          },
        }
      );
    }
  });

  // 9. Parallax Photos (transform only)
  document.querySelectorAll('[data-parallax]').forEach((img) => {
    const speed = parseFloat(img.getAttribute('data-parallax') || '0.12');
    gsap.fromTo(
      img,
      { yPercent: -speed * 50 },
      {
        yPercent: speed * 50,
        ease: 'none',
        scrollTrigger: {
          trigger: img.closest('section') || img,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      }
    );
  });

  // 10. Home Page Scroll Choreography (matchMedia for smooth iPhone vs Desktop)
  const mm = gsap.matchMedia();

  // Desktop (>= 768px): full pinned sections + horizontal-scroll House Favourites
  mm.add('(min-width: 768px)', () => {
    const hero = document.querySelector('[data-hero-section]');
    if (hero) {
      gsap.to(hero, {
        scale: 0.94,
        opacity: 0.25,
        y: -28,
        ease: 'none',
        scrollTrigger: {
          trigger: hero,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
    }

    const ritualTrack = document.querySelector('[data-ritual-track]');
    if (ritualTrack) {
      gsap.fromTo(
        ritualTrack,
        { xPercent: 4 },
        {
          xPercent: -4,
          ease: 'none',
          scrollTrigger: {
            trigger: '[data-ritual-strip]',
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );
    }

    const favSection = document.querySelector('[data-favourites-section]');
    const favTrack = document.querySelector('[data-favourites-track]');
    if (favSection && favTrack) {
      gsap.fromTo(
        favTrack,
        { x: 48 },
        {
          x: -140,
          ease: 'none',
          scrollTrigger: {
            trigger: favSection,
            start: 'top 12%',
            end: '+=420',
            pin: true,
            scrub: 1,
            anticipatePin: 1,
          },
        }
      );
    }

    const visitBanner = document.querySelector('[data-visit-banner]');
    if (visitBanner) {
      gsap.fromTo(
        visitBanner,
        { scale: 0.97, opacity: 0.9 },
        {
          scale: 1,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: visitBanner,
            start: 'top 80%',
            end: 'top 25%',
            scrub: true,
          },
        }
      );
    }
  });

  // Mobile (< 768px): simpler, lag-free transform/opacity transitions without pinning
  mm.add('(max-width: 767px)', () => {
    const hero = document.querySelector('[data-hero-section]');
    if (hero) {
      gsap.to(hero, {
        opacity: 0.6,
        y: -14,
        ease: 'none',
        scrollTrigger: {
          trigger: hero,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
    }
  });
});
