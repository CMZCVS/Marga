// ============================================================
// Help Carousel Interactions (Simple + Smooth)
// - arrows, dots, keyboard
// - keeps one-by-one sliding, adds active-slide class for CSS animation
// ============================================================
(function () {
  function initCarousel(root) {
    const track = root.querySelector('.carousel-track');
    const slides = Array.from(root.querySelectorAll('.carousel-slide'));
    const prevBtn = root.querySelector('[data-carousel-prev]');
    const nextBtn = root.querySelector('[data-carousel-next]');
    const dotsHost = root.querySelector('.carousel-dots');
    const address = document.getElementById('helpCarouselAddress');

    if (!track || slides.length === 0) return;

    let index = 0;

    // Build dots (if container exists)
    if (dotsHost) {
      dotsHost.innerHTML = '';
      slides.forEach((_, i) => {
        const b = document.createElement('button');
        b.className = 'dot' + (i === 0 ? ' is-active' : '');
        b.type = 'button';
        b.setAttribute('aria-label', `Go to slide ${i + 1}`);
        b.addEventListener('click', () => goTo(i));
        dotsHost.appendChild(b);
      });
    }

    function setAddress(i) {
      if (!address) return;
      const url = slides[i]?.getAttribute('data-url') || `help://slide-${i + 1}`;
      address.textContent = url;
    }

    function updateDots(i) {
      if (!dotsHost) return;
      const dots = Array.from(dotsHost.querySelectorAll('.dot'));
      dots.forEach((d, di) => d.classList.toggle('is-active', di === i));
    }

    function updateActiveSlide(i) {
      slides.forEach((s, si) => s.classList.toggle('is-active', si === i));
    }

    function goTo(i) {
      index = (i + slides.length) % slides.length;
      track.style.transform = `translateX(-${index * 100}%)`;
      updateDots(index);
      updateActiveSlide(index);
      setAddress(index);
    }

    function next() { goTo(index + 1); }
    function prev() { goTo(index - 1); }

    // Buttons
    prevBtn && prevBtn.addEventListener('click', prev);
    nextBtn && nextBtn.addEventListener('click', next);

    // Keyboard
    root.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
    });

    // Init
    goTo(0);
  }

  document.addEventListener('DOMContentLoaded', () => {
    const carousel = document.getElementById('helpCarousel');
    if (carousel) initCarousel(carousel);
  });
})();
