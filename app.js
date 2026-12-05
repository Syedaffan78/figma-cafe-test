document.addEventListener('DOMContentLoaded', () => {
  // Menu category pill tabs
  const categoryButtons = document.querySelectorAll('[data-category-target]');
  categoryButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      categoryButtons.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      const targetId = btn.getAttribute('data-category-target');
      const targetEl = targetId ? document.getElementById(targetId) : null;
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // Newsletter form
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

  // Contact form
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

  // Login form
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
});
