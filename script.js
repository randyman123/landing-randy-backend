/* ══════════════════════════════════════════════
   Randy Vilches — Landing Backend
   script.js
══════════════════════════════════════════════ */

// ── Header scroll state ──────────────────────
const header = document.getElementById('header');

window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 20);
}, { passive: true });

// ── Hamburger menu ───────────────────────────
const hamburger = document.getElementById('hamburger');
const nav       = document.getElementById('nav');

hamburger.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  hamburger.setAttribute('aria-expanded', open);
  const spans = hamburger.querySelectorAll('span');
  if (open) {
    spans[0].style.transform = 'translateY(7px) rotate(45deg)';
    spans[1].style.opacity   = '0';
    spans[2].style.transform = 'translateY(-7px) rotate(-45deg)';
  } else {
    spans[0].style.transform = '';
    spans[1].style.opacity   = '';
    spans[2].style.transform = '';
  }
});

nav.querySelectorAll('.nav__link').forEach(link => {
  link.addEventListener('click', () => {
    nav.classList.remove('open');
    hamburger.setAttribute('aria-expanded', false);
    const spans = hamburger.querySelectorAll('span');
    spans[0].style.transform = '';
    spans[1].style.opacity   = '';
    spans[2].style.transform = '';
  });
});

// ── Expandable project photo carousels ──────
document.querySelectorAll('.project-showcase').forEach(showcase => {
  const button = showcase.querySelector('.project-showcase__toggle');
  const photoCarousel = showcase.querySelector('.project-photo-carousel');
  const track = photoCarousel?.querySelector('.project-photo-carousel__track');
  const slides = [...(photoCarousel?.querySelectorAll('.project-photo-carousel__slide') || [])];
  const previous = photoCarousel?.querySelector('.project-photo-carousel__prev');
  const next = photoCarousel?.querySelector('.project-photo-carousel__next');
  const indicatorsContainer = photoCarousel?.querySelector('.project-photo-carousel__indicators');
  if (!button || !photoCarousel || !track || !previous || !next || !indicatorsContainer || !slides.length) return;

  let currentSlide = 0;
  let touchStartX = 0;

  const indicators = slides.map((_, index) => {
    const indicator = document.createElement('button');
    indicator.type = 'button';
    indicator.setAttribute('aria-label', `Ver foto ${index + 2}`);
    indicator.classList.toggle('is-active', index === 0);
    indicator.addEventListener('click', () => showSlide(index));
    indicatorsContainer.appendChild(indicator);
    return indicator;
  });

  const showSlide = (index) => {
    currentSlide = (index + slides.length) % slides.length;
    track.style.transform = `translateX(-${currentSlide * 100}%)`;
    indicators.forEach((indicator, indicatorIndex) => {
      indicator.classList.toggle('is-active', indicatorIndex === currentSlide);
    });
  };

  if (slides.length === 1) photoCarousel.classList.add('has-single-slide');

  button.addEventListener('click', () => {
    const isOpen = photoCarousel.classList.toggle('is-open');
    photoCarousel.setAttribute('aria-hidden', String(!isOpen));
    button.setAttribute('aria-expanded', String(isOpen));
    button.textContent = isOpen ? 'Cerrar fotos' : 'Ver más fotos';
  });

  previous.addEventListener('click', () => showSlide(currentSlide - 1));
  next.addEventListener('click', () => showSlide(currentSlide + 1));

  track.addEventListener('touchstart', event => {
    touchStartX = event.changedTouches[0].clientX;
  }, { passive: true });

  track.addEventListener('touchend', event => {
    const distance = event.changedTouches[0].clientX - touchStartX;
    if (Math.abs(distance) < 45) return;
    showSlide(currentSlide + (distance < 0 ? 1 : -1));
  }, { passive: true });
});

// ── Viewer for main project images ──────────
const projectViewer = document.getElementById('project-image-viewer');

if (projectViewer) {
  const viewerImage = projectViewer.querySelector('.project-image-viewer__image');
  const closeViewerButton = projectViewer.querySelector('.project-image-viewer__close');
  const previousViewerButton = projectViewer.querySelector('.project-image-viewer__control--prev');
  const nextViewerButton = projectViewer.querySelector('.project-image-viewer__control--next');
  const viewerCounter = projectViewer.querySelector('.project-image-viewer__counter');
  let viewerImages = [];
  let viewerIndex = 0;

  const showViewerImage = index => {
    if (!viewerImages.length) return;
    viewerIndex = (index + viewerImages.length) % viewerImages.length;
    const image = viewerImages[viewerIndex];
    viewerImage.src = image.currentSrc || image.src;
    viewerImage.alt = image.alt;
    viewerCounter.textContent = `${viewerIndex + 1} / ${viewerImages.length}`;
  };

  const closeProjectViewer = () => {
    projectViewer.classList.remove('is-open');
    projectViewer.setAttribute('aria-hidden', 'true');
    viewerImage.src = '';
    viewerImage.alt = '';
    viewerImages = [];
    viewerCounter.textContent = '';
    document.body.classList.remove('project-viewer-open');
  };

  const openProjectViewer = (images, index = 0) => {
    viewerImages = images;
    showViewerImage(index);
    projectViewer.classList.add('is-open');
    projectViewer.setAttribute('aria-hidden', 'false');
    document.body.classList.add('project-viewer-open');
    closeViewerButton.focus();
  };

  document.querySelectorAll('.project-showcase').forEach(showcase => {
    const images = [...showcase.querySelectorAll('.project-showcase__main, .project-photo-carousel__slide img')];
    images.forEach((image, index) => {
      image.tabIndex = 0;
      image.setAttribute('role', 'button');
      image.setAttribute('aria-label', `${image.alt}. Ampliar imagen`);
      image.addEventListener('click', () => openProjectViewer(images, index));
      image.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          openProjectViewer(images, index);
        }
      });
    });
  });

  previousViewerButton.addEventListener('click', () => showViewerImage(viewerIndex - 1));
  nextViewerButton.addEventListener('click', () => showViewerImage(viewerIndex + 1));
  closeViewerButton.addEventListener('click', closeProjectViewer);
  projectViewer.addEventListener('click', event => {
    if (event.target === projectViewer) closeProjectViewer();
  });
  document.addEventListener('keydown', event => {
    if (!projectViewer.classList.contains('is-open')) return;
    if (event.key === 'Escape') closeProjectViewer();
    if (event.key === 'ArrowLeft') showViewerImage(viewerIndex - 1);
    if (event.key === 'ArrowRight') showViewerImage(viewerIndex + 1);
  });
}

// ── Personal photo carousel ──────────────────
const carousel = document.querySelector('.about-carousel');

if (carousel) {
  const track = carousel.querySelector('.about-carousel__track');
  const slides = [...carousel.querySelectorAll('.about-carousel__slide')];
  const indicatorsContainer = carousel.querySelector('.about-carousel__indicators');
  const previous = carousel.querySelector('.about-carousel__control--prev');
  const next = carousel.querySelector('.about-carousel__control--next');
  let currentSlide = 0;
  let touchStartX = 0;

  slides.forEach((_, index) => {
    const indicator = document.createElement('button');
    indicator.type = 'button';
    indicator.setAttribute('aria-label', `Ver fotografía ${index + 1}`);
    if (index === 0) {
      indicator.classList.add('is-active');
      indicator.setAttribute('aria-current', 'true');
    }
    indicatorsContainer.appendChild(indicator);
  });

  const indicators = [...indicatorsContainer.querySelectorAll('button')];

  const showSlide = (index) => {
    currentSlide = (index + slides.length) % slides.length;
    track.style.transform = `translateX(-${currentSlide * 100}%)`;
    slides.forEach((slide, i) => slide.classList.toggle('is-active', i === currentSlide));
    indicators.forEach((indicator, i) => {
      const active = i === currentSlide;
      indicator.classList.toggle('is-active', active);
      if (active) indicator.setAttribute('aria-current', 'true');
      else indicator.removeAttribute('aria-current');
    });
  };

  previous.addEventListener('click', () => showSlide(currentSlide - 1));
  next.addEventListener('click', () => showSlide(currentSlide + 1));
  indicators.forEach((indicator, index) => indicator.addEventListener('click', () => showSlide(index)));

  track.addEventListener('touchstart', event => {
    touchStartX = event.changedTouches[0].clientX;
  }, { passive: true });

  track.addEventListener('touchend', event => {
    const distance = event.changedTouches[0].clientX - touchStartX;
    if (Math.abs(distance) < 45) return;
    showSlide(currentSlide + (distance < 0 ? 1 : -1));
  }, { passive: true });
}

// ── Intersection Observer: reveal + stack bars ──
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (!entry.isIntersecting) return;

    const el    = entry.target;
    const delay = Number(el.dataset.delay) || 0;

    setTimeout(() => {
      el.classList.add('visible');
    }, delay);

    revealObserver.unobserve(el);
  });
}, { threshold: 0.1 });

document.querySelectorAll('.reveal').forEach((el, idx) => {
  el.dataset.delay = Math.min(idx * 80, 320);
  revealObserver.observe(el);
});

// ── Smooth scroll for anchor links ──────────
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', (e) => {
    const id     = anchor.getAttribute('href');
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    const top = target.getBoundingClientRect().top + window.scrollY - 80;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

// ── Active nav link on scroll ─────────────────
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav__link[href^="#"]');

const activeObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const id = entry.target.id;
    navLinks.forEach(link => {
      link.classList.toggle('nav__link--active', link.getAttribute('href') === `#${id}`);
    });
  });
}, { threshold: 0.35 });

sections.forEach(s => activeObserver.observe(s));

// ── Subtle parallax on hero terminal lines ───
window.addEventListener('scroll', () => {
  const scrollY = window.scrollY;
  document.querySelectorAll('.tl').forEach((el, i) => {
    const speed = 0.025 + i * 0.008;
    el.style.transform = `translateX(${scrollY * speed}px)`;
  });
}, { passive: true });

// ── WhatsApp FAB: show tooltip on mobile after 3s ──
const fab = document.querySelector('.whatsapp-fab');
if (fab && window.innerWidth <= 768) {
  setTimeout(() => {
    const tooltip = fab.querySelector('.whatsapp-fab__tooltip');
    if (tooltip) {
      tooltip.style.opacity = '1';
      setTimeout(() => { tooltip.style.opacity = ''; }, 2500);
    }
  }, 3000);
}
