/* =============================================
   FITPULSE — Main Application Script
   
   Handles all homepage interactivity:
   - Loading screen
   - Navbar scroll behavior
   - Mobile menu toggle
   - Smooth scrolling & active links
   - Hero counter animation & particles
   - Workout filter
   - BMI calculator
   - Motivation quote generator
   - Testimonial slider
   - Contact form
   - Auth modal (login/signup)
   - Toast notifications
   - Back-to-top button
   - Scroll reveal animations
   
   Dependencies: storage.js, auth.js, dashboard.js
   ============================================= */

// =============================================
// DOM READY
// =============================================
document.addEventListener('DOMContentLoaded', () => {
  // Seed demo data on first visit
  StorageService.seedDemoData();

  // Initialize all features
  initLoader();
  initNavbar();
  initMobileMenu();
  initSmoothScroll();
  initHeroParticles();
  initHeroCounters();
  initWorkoutFilter();
  initTestimonialSlider();
  initScrollReveal();
  initBackToTop();
  updateAuthUI();
});

// =============================================
// LOADING SCREEN
// =============================================
function initLoader() {
  const loader = document.getElementById('loader');
  if (!loader) return;

  window.addEventListener('load', () => {
    setTimeout(() => {
      loader.classList.add('loaded');
      document.body.classList.remove('no-scroll');
    }, 1800); // Wait for load animation to complete
  });

  // Fallback: hide after 4 seconds max
  setTimeout(() => {
    loader.classList.add('loaded');
    document.body.classList.remove('no-scroll');
  }, 4000);
}

// =============================================
// NAVBAR
// =============================================
function initNavbar() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;

  let lastScroll = 0;

  window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;

    // Add scrolled class for background
    if (currentScroll > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    lastScroll = currentScroll;
  }, { passive: true });

  // Update active link on scroll
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.navbar__link');

  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(section => {
      const sectionTop = section.offsetTop - 100;
      if (window.pageYOffset >= sectionTop) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('active');
      }
    });
  }, { passive: true });
}

// =============================================
// MOBILE MENU
// =============================================
function initMobileMenu() {
  const toggle = document.getElementById('navToggle');
  const menu = document.getElementById('navMenu');
  if (!toggle || !menu) return;

  toggle.addEventListener('click', () => {
    const isOpen = menu.classList.contains('open');
    menu.classList.toggle('open');
    toggle.classList.toggle('active');
    toggle.setAttribute('aria-expanded', !isOpen);
    document.body.classList.toggle('no-scroll', !isOpen);
  });

  // Close menu when clicking a link
  menu.querySelectorAll('.navbar__link').forEach(link => {
    link.addEventListener('click', () => {
      menu.classList.remove('open');
      toggle.classList.remove('active');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('no-scroll');
    });
  });
}

// =============================================
// SMOOTH SCROLLING
// =============================================
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        const navbarHeight = document.getElementById('navbar')?.offsetHeight || 70;
        const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - navbarHeight;

        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth'
        });
      }
    });
  });
}

// =============================================
// HERO PARTICLES
// =============================================
function initHeroParticles() {
  const container = document.getElementById('heroParticles');
  if (!container) return;

  for (let i = 0; i < 30; i++) {
    const particle = document.createElement('div');
    particle.classList.add('hero-particle');
    particle.style.left = `${Math.random() * 100}%`;
    particle.style.setProperty('--duration', `${4 + Math.random() * 6}s`);
    particle.style.setProperty('--delay', `${Math.random() * 5}s`);
    particle.style.width = `${2 + Math.random() * 4}px`;
    particle.style.height = particle.style.width;
    particle.style.opacity = `${0.1 + Math.random() * 0.4}`;
    container.appendChild(particle);
  }
}

// =============================================
// HERO COUNTER ANIMATION
// =============================================
function initHeroCounters() {
  const counters = document.querySelectorAll('[data-count]');
  if (counters.length === 0) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(counter => observer.observe(counter));
}

function animateCounter(el) {
  const target = parseInt(el.getAttribute('data-count'), 10);
  const duration = 2000;
  const start = performance.now();

  function update(currentTime) {
    const elapsed = currentTime - start;
    const progress = Math.min(elapsed / duration, 1);

    // Ease-out curve
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.floor(eased * target);

    el.textContent = current.toLocaleString();

    if (progress < 1) {
      requestAnimationFrame(update);
    } else {
      el.textContent = target.toLocaleString();
    }
  }

  requestAnimationFrame(update);
}

// =============================================
// WORKOUT FILTER
// =============================================
function initWorkoutFilter() {
  const filterBtns = document.querySelectorAll('.workouts__filter-btn');
  const cards = document.querySelectorAll('.workout-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter');

      // Update active button
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      // Filter cards
      cards.forEach(card => {
        if (filter === 'all' || card.getAttribute('data-level') === filter) {
          card.classList.remove('filter-hidden');
          card.style.animation = 'slideUp 0.5s ease forwards';
        } else {
          card.classList.add('filter-hidden');
        }
      });
    });
  });
}

// =============================================
// BMI CALCULATOR
// =============================================
let currentBMIUnit = 'metric';
let lastBMIResult = null;

function switchBMIUnit(unit) {
  currentBMIUnit = unit;
  const heightUnit = document.getElementById('heightUnit');
  const weightUnit = document.getElementById('weightUnit');
  const unitBtns = document.querySelectorAll('.bmi__unit-btn');

  unitBtns.forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-unit') === unit);
  });

  if (unit === 'metric') {
    heightUnit.textContent = 'cm';
    weightUnit.textContent = 'kg';
    document.getElementById('bmiHeight').placeholder = '170';
    document.getElementById('bmiWeight').placeholder = '70';
  } else {
    heightUnit.textContent = 'in';
    weightUnit.textContent = 'lb';
    document.getElementById('bmiHeight').placeholder = '67';
    document.getElementById('bmiWeight').placeholder = '154';
  }
}

function calculateBMI() {
  const height = parseFloat(document.getElementById('bmiHeight').value);
  const weight = parseFloat(document.getElementById('bmiWeight').value);

  if (!height || !weight || height <= 0 || weight <= 0) {
    showToast('Please enter valid height and weight values.', 'error');
    return;
  }

  let bmi;
  if (currentBMIUnit === 'metric') {
    // Metric: weight(kg) / (height(m))²
    const heightM = height / 100;
    bmi = weight / (heightM * heightM);
  } else {
    // Imperial: (weight(lb) × 703) / (height(in))²
    bmi = (weight * 703) / (height * height);
  }

  bmi = parseFloat(bmi.toFixed(1));
  lastBMIResult = { bmi, height, weight, unit: currentBMIUnit };

  // Determine category
  let category, advice, barPosition;
  if (bmi < 18.5) {
    category = 'Underweight';
    advice = 'You may need to gain some weight. Focus on nutrient-dense foods, healthy fats, and strength training to build muscle mass.';
    barPosition = (bmi / 18.5) * 25;
  } else if (bmi < 25) {
    category = 'Normal Weight';
    advice = 'Great job! You\'re in a healthy range. Maintain your weight with balanced nutrition and regular exercise.';
    barPosition = 25 + ((bmi - 18.5) / (25 - 18.5)) * 25;
  } else if (bmi < 30) {
    category = 'Overweight';
    advice = 'Consider increasing your physical activity and monitoring your calorie intake. Small changes can make a big difference!';
    barPosition = 50 + ((bmi - 25) / (30 - 25)) * 25;
  } else {
    category = 'Obese';
    advice = 'It\'s recommended to consult with a healthcare professional. A combination of diet changes and regular exercise can help improve your health.';
    barPosition = Math.min(75 + ((bmi - 30) / 10) * 25, 98);
  }

  // Display result
  const resultEl = document.getElementById('bmiResult');
  const valueEl = document.getElementById('bmiValue');
  const categoryEl = document.getElementById('bmiCategory');
  const adviceEl = document.getElementById('bmiAdvice');
  const indicatorEl = document.getElementById('bmiIndicator');

  resultEl.classList.remove('hidden');
  valueEl.textContent = bmi;
  categoryEl.textContent = category;
  adviceEl.textContent = advice;

  // Animate indicator position
  setTimeout(() => {
    indicatorEl.style.left = `${barPosition}%`;
  }, 100);
}

async function saveBMIResult() {
  if (!lastBMIResult) return;

  if (!Auth.isAuthenticated()) {
    showToast('Please log in to save your BMI history.', 'info');
    openAuthModal('login');
    return;
  }

  try {
    const user = await Auth.getCurrentUser();
    await StorageService.saveBMI({
      userId: user.id,
      ...lastBMIResult,
    });
    showToast('BMI record saved to your history! 📊', 'success');
  } catch (error) {
    showToast('Failed to save BMI record.', 'error');
    console.error('[BMI] Save error:', error);
  }
}

// =============================================
// MOTIVATION QUOTES
// =============================================
const motivationQuotes = [
  { text: "The only bad workout is the one that didn't happen.", author: "Unknown" },
  { text: "Your body can stand almost anything. It's your mind that you have to convince.", author: "Unknown" },
  { text: "Fitness is not about being better than someone else. It's about being better than you used to be.", author: "Khloe Kardashian" },
  { text: "The pain you feel today will be the strength you feel tomorrow.", author: "Arnold Schwarzenegger" },
  { text: "Don't count the days, make the days count.", author: "Muhammad Ali" },
  { text: "The only person you are destined to become is the person you decide to be.", author: "Ralph Waldo Emerson" },
  { text: "Success isn't always about greatness. It's about consistency.", author: "Dwayne Johnson" },
  { text: "Take care of your body. It's the only place you have to live.", author: "Jim Rohn" },
  { text: "The difference between the impossible and the possible lies in determination.", author: "Tommy Lasorda" },
  { text: "You don't have to be great to start, but you have to start to be great.", author: "Zig Ziglar" },
  { text: "The clock is ticking. Are you becoming the person you want to be?", author: "Greg Plitt" },
  { text: "What hurts today makes you stronger tomorrow.", author: "Jay Cutler" },
  { text: "Wake up with determination. Go to bed with satisfaction.", author: "Unknown" },
  { text: "The body achieves what the mind believes.", author: "Napoleon Hill" },
  { text: "Rome wasn't built in a day, but they worked on it every single day.", author: "Unknown" },
  { text: "Motivation is what gets you started. Habit is what keeps you going.", author: "Jim Ryun" },
  { text: "When you feel like quitting, think about why you started.", author: "Unknown" },
  { text: "Strive for progress, not perfection.", author: "Unknown" },
  { text: "Sweat is just fat crying.", author: "Unknown" },
  { text: "If it doesn't challenge you, it doesn't change you.", author: "Fred DeVito" },
];

let lastQuoteIndex = -1;

function generateQuote() {
  const quoteEl = document.getElementById('motivationQuote');
  const authorEl = document.getElementById('motivationAuthor');
  if (!quoteEl || !authorEl) return;

  // Get a different quote than the last one
  let index;
  do {
    index = Math.floor(Math.random() * motivationQuotes.length);
  } while (index === lastQuoteIndex && motivationQuotes.length > 1);

  lastQuoteIndex = index;
  const quote = motivationQuotes[index];

  // Animate transition
  quoteEl.style.opacity = '0';
  authorEl.style.opacity = '0';

  setTimeout(() => {
    quoteEl.textContent = quote.text;
    authorEl.textContent = `— ${quote.author}`;
    quoteEl.style.opacity = '1';
    authorEl.style.opacity = '1';
  }, 300);
}

// =============================================
// TESTIMONIAL SLIDER
// =============================================
let currentTestimonial = 0;
let totalTestimonials = 0;
let autoSlideInterval = null;

function initTestimonialSlider() {
  const track = document.getElementById('testimonialTrack');
  const dotsContainer = document.getElementById('testimonialDots');
  if (!track || !dotsContainer) return;

  const cards = track.querySelectorAll('.testimonial-card');
  totalTestimonials = cards.length;

  // Create dots
  for (let i = 0; i < totalTestimonials; i++) {
    const dot = document.createElement('div');
    dot.classList.add('testimonials__dot');
    if (i === 0) dot.classList.add('active');
    dot.addEventListener('click', () => goToTestimonial(i));
    dotsContainer.appendChild(dot);
  }

  // Auto-slide every 5 seconds
  startAutoSlide();

  // Pause on hover
  track.addEventListener('mouseenter', stopAutoSlide);
  track.addEventListener('mouseleave', startAutoSlide);
}

function slideTestimonials(direction) {
  currentTestimonial += direction;

  if (currentTestimonial >= totalTestimonials) currentTestimonial = 0;
  if (currentTestimonial < 0) currentTestimonial = totalTestimonials - 1;

  goToTestimonial(currentTestimonial);
}

function goToTestimonial(index) {
  currentTestimonial = index;
  const track = document.getElementById('testimonialTrack');
  if (!track) return;

  track.style.transform = `translateX(-${index * 100}%)`;

  // Update dots
  document.querySelectorAll('.testimonials__dot').forEach((dot, i) => {
    dot.classList.toggle('active', i === index);
  });
}

function startAutoSlide() {
  stopAutoSlide();
  autoSlideInterval = setInterval(() => slideTestimonials(1), 5000);
}

function stopAutoSlide() {
  if (autoSlideInterval) {
    clearInterval(autoSlideInterval);
    autoSlideInterval = null;
  }
}

// =============================================
// CONTACT FORM
// =============================================
function handleContactSubmit(e) {
  e.preventDefault();

  const name = document.getElementById('contactName').value.trim();
  const email = document.getElementById('contactEmail').value.trim();
  const subject = document.getElementById('contactSubject').value.trim();
  const message = document.getElementById('contactMessage').value.trim();

  if (!name || !email || !subject || !message) {
    showToast('Please fill in all fields.', 'error');
    return;
  }

  // FUTURE API: POST /api/contact
  // For now, simulate sending
  const btn = document.getElementById('contactSubmitBtn');
  btn.disabled = true;
  btn.innerHTML = '<span>Sending...</span>';

  setTimeout(() => {
    showToast('Message sent successfully! We\'ll get back to you soon. 📧', 'success');
    document.getElementById('contactForm').reset();
    btn.disabled = false;
    btn.innerHTML = `
      <span>Send Message</span>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/></svg>
    `;
  }, 1500);
}

// =============================================
// AUTH MODAL
// =============================================
function openAuthModal(tab = 'login') {
  const modal = document.getElementById('authModal');
  if (!modal) return;

  modal.classList.add('active');
  document.body.classList.add('no-scroll');
  switchAuthTab(tab);
}

function closeAuthModal() {
  const modal = document.getElementById('authModal');
  if (!modal) return;

  modal.classList.remove('active');
  document.body.classList.remove('no-scroll');

  // Clear forms
  document.getElementById('loginForm')?.reset();
  document.getElementById('signupForm')?.reset();
  hideElement('loginError');
  hideElement('loginSuccess');
  hideElement('signupError');
  hideElement('signupSuccess');
}

function switchAuthTab(tab) {
  const loginTab = document.getElementById('loginTab');
  const signupTab = document.getElementById('signupTab');
  const loginForm = document.getElementById('loginForm');
  const signupForm = document.getElementById('signupForm');

  if (tab === 'login') {
    loginTab.classList.add('active');
    signupTab.classList.remove('active');
    loginForm.classList.remove('hidden');
    signupForm.classList.add('hidden');
  } else {
    loginTab.classList.remove('active');
    signupTab.classList.add('active');
    loginForm.classList.add('hidden');
    signupForm.classList.remove('hidden');
  }
}

async function handleLogin(e) {
  e.preventDefault();

  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;
  const errorEl = document.getElementById('loginError');
  const successEl = document.getElementById('loginSuccess');
  const btn = document.getElementById('loginSubmitBtn');

  hideElement('loginError');
  hideElement('loginSuccess');
  btn.disabled = true;
  btn.innerHTML = '<span>Logging in...</span>';

  try {
    const user = await Auth.loginUser(email, password);

    showElement('loginSuccess', `Welcome back, ${user.username}! 🎉`);
    showToast(`Welcome back, ${user.username}! 💪`, 'success');

    setTimeout(() => {
      closeAuthModal();
      updateAuthUI();
    }, 1000);
  } catch (error) {
    showElement('loginError', error.message);
    document.getElementById('loginForm').classList.add('shake');
    setTimeout(() => document.getElementById('loginForm').classList.remove('shake'), 500);
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<span>Log In</span>';
  }
}

async function handleSignup(e) {
  e.preventDefault();

  const username = document.getElementById('signupName').value.trim();
  const email = document.getElementById('signupEmail').value.trim();
  const password = document.getElementById('signupPassword').value;
  const confirmPassword = document.getElementById('signupConfirm').value;
  const errorEl = document.getElementById('signupError');
  const successEl = document.getElementById('signupSuccess');
  const btn = document.getElementById('signupSubmitBtn');

  hideElement('signupError');
  hideElement('signupSuccess');
  btn.disabled = true;
  btn.innerHTML = '<span>Creating account...</span>';

  try {
    const user = await Auth.signupUser(username, email, password, confirmPassword);

    showElement('signupSuccess', `Account created! Welcome, ${user.username}! 🚀`);
    showToast(`Welcome to FitPulse, ${user.username}! 🎉`, 'success');

    setTimeout(() => {
      closeAuthModal();
      updateAuthUI();
    }, 1000);
  } catch (error) {
    showElement('signupError', error.message);
    document.getElementById('signupForm').classList.add('shake');
    setTimeout(() => document.getElementById('signupForm').classList.remove('shake'), 500);
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<span>Create Account</span>';
  }
}

// =============================================
// AUTH UI UPDATE
// =============================================
function updateAuthUI() {
  const authBtn = document.getElementById('authBtn');
  if (!authBtn) return;

  if (Auth.isAuthenticated()) {
    Auth.getCurrentUser().then(user => {
      if (user) {
        authBtn.textContent = user.username;
        authBtn.onclick = () => {
          window.location.href = 'pages/dashboard.html';
        };
        authBtn.classList.remove('btn--outline');
        authBtn.classList.add('btn--primary');
      }
    });
  } else {
    authBtn.textContent = 'Log In';
    authBtn.onclick = () => openAuthModal('login');
    authBtn.classList.add('btn--outline');
    authBtn.classList.remove('btn--primary');
  }
}

// =============================================
// WORKOUT START HANDLER
// =============================================
async function handleStartWorkout(workoutName, calories, duration) {
  if (!Auth.isAuthenticated()) {
    showToast('Log in to track your workouts!', 'info');
    openAuthModal('login');
    return;
  }

  try {
    const user = await Auth.getCurrentUser();
    await StorageService.saveWorkout({
      userId: user.id,
      workoutName,
      caloriesBurned: calories,
      duration,
    });
    showToast(`${workoutName} logged! 🔥 ${calories} cal burned.`, 'success');
  } catch (error) {
    showToast('Failed to log workout.', 'error');
    console.error('[Workout] Error:', error);
  }
}

// =============================================
// TOAST NOTIFICATIONS
// =============================================
function showToast(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast toast--${type}`;
  toast.innerHTML = `
    <span>${type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️'}</span>
    <span>${message}</span>
  `;

  container.appendChild(toast);

  // Auto-remove after 3 seconds
  setTimeout(() => {
    toast.classList.add('removing');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// =============================================
// SCROLL REVEAL
// =============================================
function initScrollReveal() {
  const revealElements = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right, .reveal-scale');

  if (revealElements.length === 0) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px',
  });

  revealElements.forEach(el => observer.observe(el));
}

// =============================================
// BACK TO TOP BUTTON
// =============================================
function initBackToTop() {
  const btn = document.getElementById('backToTop');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    if (window.pageYOffset > 500) {
      btn.classList.add('visible');
    } else {
      btn.classList.remove('visible');
    }
  }, { passive: true });
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// =============================================
// UI HELPERS
// =============================================
function showElement(id, content) {
  const el = document.getElementById(id);
  if (el) {
    el.textContent = content;
    el.classList.remove('hidden');
  }
}

function hideElement(id) {
  const el = document.getElementById(id);
  if (el) {
    el.classList.add('hidden');
  }
}

// Close modal on Escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeAuthModal();
  }
});
