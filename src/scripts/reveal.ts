// Fade-up reveal for content blocks as they scroll into view.
// Blocks already on screen at load are left alone, and nothing animates
// for visitors who ask for reduced motion. Without JavaScript, everything
// simply shows as normal.

const SELECTORS = [
  '.section-heading',
  '.credentials',
  '.project-preview',
  '.experience-entry',
  '.achievement-entry',
  '.project-title-block',
  '.project-detail__section',
  '.project-media__cover',
  '.project-media__figure',
  '.project-related',
  '.about-intro',
  '.about-section',
  '.score-card',
].join(',');

const STAGGER_MS = 80;
const MAX_STAGGER_STEPS = 4;

function setUpReveal(): void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!('IntersectionObserver' in window)) return;

  const candidates = Array.from(document.querySelectorAll<HTMLElement>(SELECTORS));
  // Skip blocks nested inside another revealed block, so nothing animates twice.
  const targets = candidates.filter((element) => !element.parentElement?.closest(SELECTORS));

  const finish = (element: HTMLElement) => {
    element.classList.remove('reveal', 'reveal--visible');
    element.style.removeProperty('transition-delay');
  };

  const observer = new IntersectionObserver(
    (entries) => {
      const entering = entries
        .filter((entry) => entry.isIntersecting)
        .map((entry) => entry.target as HTMLElement)
        .sort((a, b) => {
          const ra = a.getBoundingClientRect();
          const rb = b.getBoundingClientRect();
          return ra.top - rb.top || ra.left - rb.left;
        });

      entering.forEach((element, index) => {
        observer.unobserve(element);
        const step = Math.min(index, MAX_STAGGER_STEPS);
        if (step > 0) element.style.transitionDelay = `${step * STAGGER_MS}ms`;
        const onEnd = (event: TransitionEvent) => {
          if (event.target !== element) return; // ignore transitions from children
          element.removeEventListener('transitionend', onEnd);
          finish(element);
        };
        element.addEventListener('transitionend', onEnd);
        // Safety net in case transitionend never fires.
        window.setTimeout(() => finish(element), 1500 + step * STAGGER_MS);
        element.classList.add('reveal--visible');
      });
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
  );

  const viewportHeight = window.innerHeight;
  for (const element of targets) {
    const rect = element.getBoundingClientRect();
    const hiddenByLayout = rect.width === 0 && rect.height === 0;
    // Leave what is already on screen untouched.
    if (!hiddenByLayout && rect.top < viewportHeight) continue;
    element.classList.add('reveal');
    observer.observe(element);
  }
}

setUpReveal();
