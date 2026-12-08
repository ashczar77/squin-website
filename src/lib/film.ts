/**
 * The opening: the phone's camera reading a plate, on a loop. Only the scan line moves; the rest of the
 * story (the result, the ingredients, the details) arrives as the visitor scrolls, in a separate step.
 * With reduced motion the scan line simply rests in place.
 */
import { gsap } from 'gsap';

export function initFilm() {
  const phone = document.querySelector<HTMLElement>('[data-film]');
  if (!phone) return;
  phone.classList.add('is-scan');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const line = phone.querySelector<HTMLElement>('[data-scan-line]');
  if (!line) return;

  // The line sweeps down and back up across the plate, with a short rest at each end.
  const tl = gsap.timeline({ repeat: -1, paused: true, repeatDelay: 0.25 });
  tl.fromTo(line, { top: '4%' }, { top: '80%', duration: 1.6, ease: 'sine.inOut' })
    .to(line, { top: '4%', duration: 1.6, ease: 'sine.inOut' }, '+=0.25');

  // Play only while the phone is on screen.
  new IntersectionObserver(([e]) => (e.isIntersecting ? tl.play() : tl.pause()), { threshold: 0.25 }).observe(phone);
}
