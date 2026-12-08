/**
 * Plays the hero film: the camera reads a plate, then the app shows what is on it. About 12 seconds, on a
 * loop, only while the phone is on screen. With reduced motion the finished result simply stays.
 */
import { gsap } from 'gsap';

export function initFilm() {
  const phone = document.querySelector<HTMLElement>('[data-film]');
  if (!phone) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const q = <T extends Element = HTMLElement>(s: string) => phone.querySelector<T>(s)!;
  const qa = <T extends Element = HTMLElement>(s: string) => [...phone.querySelectorAll<T>(s)];

  const scan = q('[data-scene="scan"]');
  const line = q('[data-scan-line]');
  const flash = q('[data-flash]');
  const head = q('[data-head]');
  const chipsLabel = q('[data-chips-label]');
  const chips = qa('[data-chip]');
  const kcalCard = q('[data-kcal-card]');
  const kcal = q('[data-kcal]');
  const kcalBar = q('[data-kcal-bar]');
  const tubes = q('[data-tubes]');
  const fills = qa('[data-fill]');
  const grams = qa('[data-grams]');
  const fullCard = q('[data-full-card]');
  const ring = q<SVGCircleElement>('[data-ring]');
  const full = q('[data-full]');
  const coach = q('[data-coach]');
  const save = q('[data-save]');
  const saveLabel = q('.save__label');
  const saved = q('[data-saved]');
  const tags = [...document.querySelectorAll<HTMLElement>('[data-film-tag]')];

  const kcalTarget = Number(kcal.dataset.kcal);
  const fullTarget = Number(full.dataset.full);
  const counter = { kcal: 0, full: 0, grams: 0 };

  phone.classList.add('is-playing');

  const tl = gsap.timeline({ repeat: -1, paused: true, defaults: { ease: 'power3.out' } });

  // Reset to the start of the film.
  tl.call(() => {
    phone.classList.add('is-scan');
    counter.kcal = counter.full = counter.grams = 0;
    kcal.textContent = '0';
    full.textContent = '0';
    grams.forEach((g) => (g.textContent = '0'));
  });
  tl.set(scan, { autoAlpha: 1, scale: 1 })
    .set(line, { yPercent: 0, top: '30%' })
    .set([head, chipsLabel, kcalCard, tubes, fullCard], { autoAlpha: 0, y: 14 })
    .set(chips, { autoAlpha: 0, y: 8, scale: 0.92 })
    .set(kcalBar, { scaleX: 0 })
    .set(fills, { scaleY: 0 })
    .set(ring, { strokeDashoffset: 100 })
    .set(coach, { autoAlpha: 0, y: 16 })
    .set(save, { autoAlpha: 0, y: 12, scale: 1 })
    .set(saveLabel, { autoAlpha: 1 })
    .set(saved, { autoAlpha: 0 })
    .set(tags, { autoAlpha: 0, y: 10 });

  // 1. The camera sweeps the plate twice.
  tl.to(tags[0] ?? {}, { autoAlpha: 1, y: 0, duration: 0.6 }, 0.3)
    .fromTo(line, { top: '30%' }, { top: '62%', duration: 1.1, ease: 'sine.inOut', yoyo: true, repeat: 1 }, 0.2)
    .to(flash, { opacity: 0.85, duration: 0.08, ease: 'none' }, 2.45)
    .to(flash, { opacity: 0, duration: 0.35, ease: 'power2.out' }, 2.53)
    .call(() => phone.classList.remove('is-scan'), [], 2.6)
    .to(scan, { autoAlpha: 0, scale: 1.08, duration: 0.5, ease: 'power2.inOut' }, 2.6);

  // 2. What is on the plate.
  tl.to(head, { autoAlpha: 1, y: 0, duration: 0.6 }, 2.9)
    .to(chipsLabel, { autoAlpha: 1, y: 0, duration: 0.5 }, 3.2)
    .to(chips, { autoAlpha: 1, y: 0, scale: 1, duration: 0.45, stagger: 0.16, ease: 'back.out(2)' }, 3.3);

  // 3. Energy, then what it is made of.
  tl.to(kcalCard, { autoAlpha: 1, y: 0, duration: 0.6 }, 4.2)
    .to(counter, { kcal: kcalTarget, duration: 1.3, ease: 'power2.out', onUpdate: () => (kcal.textContent = String(Math.round(counter.kcal))) }, 4.35)
    .to(kcalBar, { scaleX: 1, duration: 1.3, ease: 'power2.out' }, 4.35)
    .to(tubes, { autoAlpha: 1, y: 0, duration: 0.6 }, 5.2)
    .to(fills, { scaleY: (i) => Number(fills[i].dataset.fill), duration: 1.4, ease: 'power2.inOut', stagger: 0.12 }, 5.4)
    .to(counter, {
      grams: 1,
      duration: 1.5,
      ease: 'power2.out',
      onUpdate: () => grams.forEach((g) => (g.textContent = String(Math.round(Number(g.dataset.grams) * counter.grams)))),
    }, 5.4);

  // 4. How long it keeps you full.
  tl.to(fullCard, { autoAlpha: 1, y: 0, duration: 0.6 }, 7)
    .to(ring, { strokeDashoffset: 100 - fullTarget, duration: 1.3, ease: 'power2.out' }, 7.15)
    .to(counter, { full: fullTarget, duration: 1.3, ease: 'power2.out', onUpdate: () => (full.textContent = String(Math.round(counter.full))) }, 7.15);

  // 5. The coach's advice.
  tl.to(coach, { autoAlpha: 1, y: 0, duration: 0.7, ease: 'back.out(1.4)' }, 8.8)
    .to(tags[1] ?? {}, { autoAlpha: 1, y: 0, duration: 0.6 }, 9)
    .to(tags[0] ?? {}, { autoAlpha: 0, duration: 0.4 }, 9)
    // 6. Save the plate: the button appears, is tapped, and confirms.
    .to(save, { autoAlpha: 1, y: 0, duration: 0.5 }, 9.7)
    .to(save, { scale: 0.94, duration: 0.12, ease: 'power2.in' }, 10.6)
    .to(save, { scale: 1, duration: 0.3, ease: 'back.out(3)' }, 10.72)
    .to(saveLabel, { autoAlpha: 0, duration: 0.15 }, 10.72)
    .fromTo(saved, { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 0.4, ease: 'back.out(2.5)' }, 10.8)
    // Hold, then back to the camera.
    .to({}, { duration: 1.6 })
    .to([coach, save, tags[1] ?? {}], { autoAlpha: 0, duration: 0.4 })
    .to(scan, { autoAlpha: 1, scale: 1, duration: 0.5, ease: 'power2.inOut' }, '<0.1')
    .call(() => phone.classList.add('is-scan'), [], '<');

  // Play only while the phone is on screen.
  new IntersectionObserver(([e]) => (e.isIntersecting ? tl.play() : tl.pause()), { threshold: 0.25 }).observe(phone);
}
