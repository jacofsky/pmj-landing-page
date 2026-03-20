/* scroll-observer.js
   Agrega la clase "visible" a elementos con clases anim-*
   cuando entran al viewport. También maneja el counter animation.
   Compatible con Astro View Transitions (SPA mode).
*/

function initScrollObserver() {
  // ─── Scroll animations ─────────────────────────────────────
  const animSelector = [
    '.anim-fade-up',
    '.anim-fade-in',
    '.anim-slide-left',
    '.anim-slide-right',
    '.anim-scale-in',
  ].join(', ');

  const animObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          // Una vez visible, dejar de observar para mejor performance
          animObserver.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px',
    }
  );

  // Solo observar elementos que aún no tienen la clase "visible"
  document.querySelectorAll(animSelector).forEach((el) => {
    if (!el.classList.contains('visible')) {
      animObserver.observe(el);
    }
  });

  // ─── Counter animation ─────────────────────────────────────
  // Elementos con data-counter="NUMERO" animarán el conteo
  function animateCounter(el) {
    const rawTarget = el.getAttribute('data-counter');
    const suffix = el.getAttribute('data-counter-suffix') || '';
    const prefix = el.getAttribute('data-counter-prefix') || '';
    const target = parseFloat(rawTarget);
    const duration = 1800; // ms
    const start = performance.now();

    function update(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // easeOutExpo
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      const current = Math.round(eased * target);
      el.textContent = prefix + current + suffix;

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        el.textContent = prefix + rawTarget + suffix;
      }
    }

    el.classList.add('counter-animated');
    requestAnimationFrame(update);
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
    { threshold: 0.5 }
  );

  document.querySelectorAll('[data-counter]').forEach((el) => {
    // Reiniciar el contador si la página fue recargada por View Transitions
    if (el.classList.contains('counter-animated')) {
      el.classList.remove('counter-animated');
    }
    counterObserver.observe(el);
  });
}

// Inicialización en carga normal
document.addEventListener('DOMContentLoaded', initScrollObserver);

// Reinicialización tras navegación SPA con Astro View Transitions
document.addEventListener('astro:page-load', initScrollObserver);
