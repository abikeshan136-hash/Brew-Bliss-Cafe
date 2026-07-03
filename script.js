const navToggle = document.querySelector('.nav-toggle');
const nav = document.querySelector('.nav');
const navLinks = document.querySelectorAll('.nav-link');
const orderButtons = document.querySelectorAll('.order-btn');
const heroOrderBtn = document.getElementById('heroOrderBtn');
const modal = document.getElementById('modal');
const modalMessage = document.getElementById('modalMessage');
const modalClose = document.getElementById('modalClose');
const modalOk = document.getElementById('modalOk');
const backToTop = document.getElementById('backToTop');
const sections = document.querySelectorAll('section[id]');
const contactForm = document.getElementById('contactForm');
const currentYear = document.getElementById('currentYear');
const inputs = document.querySelectorAll('.form-group input, .form-group textarea');
const body = document.body;

function setScrollProgress() {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = docHeight ? (scrollTop / docHeight) * 100 : 0;
  document.body.style.setProperty('--scroll-progress', `${progress}%`);
}

function toggleNav() {
  const expanded = navToggle.getAttribute('aria-expanded') === 'true';
  navToggle.setAttribute('aria-expanded', String(!expanded));
  nav.classList.toggle('open');
  navToggle.classList.toggle('open');
}

navToggle.addEventListener('click', toggleNav);

navLinks.forEach((link) => {
  link.addEventListener('click', () => {
    nav.classList.remove('open');
    navToggle.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
  });
});

function createRipple(event) {
  const button = event.currentTarget;
  const circle = document.createElement('span');
  const diameter = Math.max(button.clientWidth, button.clientHeight);
  const radius = diameter / 2;
  circle.style.width = circle.style.height = `${diameter}px`;
  circle.style.left = `${event.clientX - button.getBoundingClientRect().left - radius}px`;
  circle.style.top = `${event.clientY - button.getBoundingClientRect().top - radius}px`;
  circle.classList.add('ripple');
  const ripple = button.getElementsByClassName('ripple')[0];
  if (ripple) ripple.remove();
  button.appendChild(circle);
}

function openModal(message) {
  modalMessage.textContent = message;
  modal.classList.add('show');
  modal.setAttribute('aria-hidden', 'false');
  body.style.overflow = 'hidden';
  clearTimeout(modal.autoClose);
  modal.autoClose = setTimeout(closeModal, 3000);
}

function closeModal() {
  modal.classList.remove('show');
  modal.setAttribute('aria-hidden', 'true');
  body.style.overflow = '';
  clearTimeout(modal.autoClose);
}

heroOrderBtn.addEventListener('click', (event) => {
  createRipple(event);
  openModal('Thank you for choosing Brew Bliss Cafe! Your order request has been received.');
});

orderButtons.forEach((button) => {
  button.addEventListener('click', (event) => {
    createRipple(event);
    const item = button.dataset.item;
    openModal(`Thank you for ordering a ${item}! We will prepare it fresh for you.`);
  });
});

modalClose.addEventListener('click', closeModal);
modalOk.addEventListener('click', closeModal);

modal.addEventListener('click', (event) => {
  if (event.target === modal) {
    closeModal();
  }
});

function updateActiveLink() {
  let index = sections.length;
  while (--index && window.scrollY + 120 < sections[index].offsetTop) {}
  navLinks.forEach((link) => link.classList.remove('active'));
  const activeLink = document.querySelector(`.nav-link[href='#${sections[index].id}']`);
  if (activeLink) activeLink.classList.add('active');
}

function handleScroll() {
  setScrollProgress();
  if (window.scrollY > 450) {
    backToTop.classList.add('show');
  } else {
    backToTop.classList.remove('show');
  }
  document.querySelector('.header').classList.toggle('shrink', window.scrollY > 60);
  updateActiveLink();
}

window.addEventListener('scroll', handleScroll);

backToTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

contactForm.addEventListener('submit', (event) => {
  event.preventDefault();
  let valid = true;
  const helpers = {
    name: 'Name cannot be empty.',
    email: 'Please enter a valid email address.',
    message: 'Message is required.',
  };

  contactForm.querySelectorAll('.form-group').forEach((group) => {
    const input = group.querySelector('input, textarea');
    const error = group.querySelector('.error-message');
    error.textContent = '';
    group.classList.remove('invalid');
    if (input.required && !input.value.trim()) {
      error.textContent = helpers[input.id];
      group.classList.add('invalid');
      valid = false;
    }
  });

  const email = contactForm.email.value.trim();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const emailError = contactForm.querySelector('#email + .error-message');

  if (email && !emailPattern.test(email)) {
    if (emailError) emailError.textContent = helpers.email;
    contactForm.querySelector('#email').closest('.form-group').classList.add('invalid');
    valid = false;
  }

  if (!valid) {
    const invalidField = contactForm.querySelector('.form-group.invalid input, .form-group.invalid textarea');
    if (invalidField) {
      invalidField.focus();
    }
    return;
  }

  const submitButton = contactForm.querySelector('button[type="submit"]');
  submitButton.classList.add('loading');
  submitButton.disabled = true;
  setTimeout(() => {
    submitButton.classList.remove('loading');
    submitButton.disabled = false;
    openModal('Thank you for contacting Brew Bliss Cafe! We will get back to you soon.');
    contactForm.reset();
    inputs.forEach((input) => {
      const group = input.closest('.form-group');
      group.classList.remove('filled');
    });
  }, 900);
});

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  },
  { threshold: 0.18 }
);

document.querySelectorAll('.fade-up').forEach((element) => observer.observe(element));

inputs.forEach((input) => {
  input.addEventListener('focus', () => {
    input.closest('.form-group').classList.add('filled');
  });
  input.addEventListener('blur', () => {
    if (!input.value.trim()) {
      input.closest('.form-group').classList.remove('filled');
    }
  });
});

currentYear.textContent = new Date().getFullYear();

window.addEventListener('load', () => {
  body.classList.add('loaded');
  updateActiveLink();
  setScrollProgress();
  attemptImageFallback();
});

/* --------------------------- */
/* Advanced Micro-Interactions */
/* --------------------------- */

// Avoid heavy effects on touch devices
const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

// Cursor spotlight
if (!isTouch) {
  const spotlight = document.createElement('div');
  spotlight.className = 'cursor-spotlight';
  document.body.appendChild(spotlight);
  let pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  let dest = { x: pointer.x, y: pointer.y };
  window.addEventListener('mousemove', (e) => {
    dest.x = e.clientX;
    dest.y = e.clientY;
    spotlight.style.opacity = '0.98';
  });

  function moveSpotlight() {
    pointer.x += (dest.x - pointer.x) * 0.18;
    pointer.y += (dest.y - pointer.y) * 0.18;
    spotlight.style.left = pointer.x + 'px';
    spotlight.style.top = pointer.y + 'px';
    requestAnimationFrame(moveSpotlight);
  }
  requestAnimationFrame(moveSpotlight);
}

// Floating decorative beans (positions randomized)
if (!isTouch) {
  const beanCount = 5;
  for (let i = 0; i < beanCount; i++) {
    const bean = document.createElement('div');
    bean.className = 'decor-bean ' + (i % 3 === 0 ? 'large' : i % 2 === 0 ? 'small' : '');
    const left = Math.random() * 90 + 'vw';
    const top = (20 + Math.random() * 70) + 'vh';
    bean.style.left = left;
    bean.style.top = top;
    const dur = 6 + Math.random() * 8;
    bean.style.animation = `beanFloat ${dur}s ease-in-out ${Math.random()*-6}s infinite`;
    bean.style.opacity = 0.08 + Math.random() * 0.12;
    document.body.appendChild(bean);
  }
}

// Image fallback detection - try user's JPG/PNG if SVG fails
function attemptImageFallback() {
  const imageSrcMap = {
    'espresso.svg': ['espresso.jpg', 'espresso.png'],
    'cappuccino.svg': ['cappuccino.jpg', 'cappuccino.png'],
    'latte.svg': ['latte.jpg', 'latte.png'],
    'mocha.svg': ['mocha.jpg', 'mocha.png'],
    'americano.svg': ['americano.jpg', 'americano.png'],
    'macchiato.svg': ['macchiato.jpg', 'macchiato.png']
  };
  
  document.querySelectorAll('img').forEach((img) => {
    const currentSrc = img.src;
    const filename = currentSrc.split('/').pop();
    if (imageSrcMap[filename]) {
      const alts = imageSrcMap[filename];
      let found = false;
      for (let alt of alts) {
        const testImg = new Image();
        testImg.onload = () => {
          img.src = currentSrc.replace(filename, alt);
          found = true;
        };
        testImg.onerror = () => {
          // try next alt
        };
        testImg.src = currentSrc.replace(filename, alt);
      }
    }
  });
}

// Parallax hero background
const hero = document.querySelector('.hero');
if (hero && !isTouch) {
  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY;
    hero.style.backgroundPosition = `center calc(50% + ${scrolled * 0.12}px)`;
  }, { passive: true });
}

// Clean hero heading - no typing effect for premium look
// Ripple hookup for dynamically created buttons (already createRipple exists)
document.querySelectorAll('button, a.btn').forEach((btn) => {
  btn.addEventListener('click', createRipple);
});

// Card tilt effect
if (!isTouch) {
  document.querySelectorAll('.menu-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      const rx = (-y / rect.height) * 10;
      const ry = (x / rect.width) * 10;
      card.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg) translateZ(8px)`;
      card.style.boxShadow = `0 30px 60px rgba(98,70,46,0.16)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      card.style.boxShadow = '';
    });
  });
}

// Animate price counters when in view
const priceObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    if (el.dataset.animated) return;
    el.dataset.animated = '1';
    const text = el.textContent.trim();
    const match = text.match(/\$?([0-9]+(?:\.[0-9]{1,2})?)/);
    if (!match) return;
    const target = parseFloat(match[1]);
    let start = null;
    const duration = 900;
    function step(ts) {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      const value = (target * progress).toFixed(2);
      el.textContent = `$${value}`;
      if (progress < 1) requestAnimationFrame(step);
      else el.classList.add('animate');
    }
    requestAnimationFrame(step);
  });
}, { threshold: 0.5 });
document.querySelectorAll('.price').forEach((p) => priceObserver.observe(p));

