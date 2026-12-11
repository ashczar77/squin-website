/**
 * The Insights tiles (see Insights.astro), played each time the section comes into view (no pinning):
 * the month's bars rise and the pillars fill; the coach's briefs arrive, the newest in front; the lock settles and
 * the promises tick in. Without motion the tiles simply show their finished state.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initInsights() {
  const section = document.querySelector<HTMLElement>('[data-insights]');
  if (!section) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const q = (s: string) => section.querySelector<HTMLElement>(s)!;
  const qa = (s: string) => [...section.querySelectorAll<HTMLElement>(s)];
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } });

  // Patterns: thirty days rise left to right, then each pillar fills and counts up.
  tl.fromTo(qa('[data-in-bar]'), { scaleY: 0 }, { scaleY: 1, duration: 0.6, stagger: 0.025 }, 0);
  qa('[data-in-pillar]').forEach((bar, i) => {
    const n = qa('[data-in-count]')[i];
    const to = Number(n.dataset.inCount);
    const c = { v: 0 };
    tl.fromTo(bar, { scaleX: 0 }, { scaleX: Number(getComputedStyle(bar).getPropertyValue('--v')), duration: 0.8 }, 0.7 + i * 0.12)
      .fromTo(c, { v: 0 }, { v: to, duration: 0.8, onUpdate: () => (n.textContent = String(Math.round(c.v))) }, 0.7 + i * 0.12);
  });

  // Coach: last week's review settles behind; tonight's brief rises in front.
  tl.fromTo(q('[data-in-brief="back"]'), { opacity: 0 }, { opacity: 0.55, duration: 0.6 }, 0.25)
    .fromTo(q('[data-in-brief="front"]'), { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.7 }, 0.6)
    .fromTo(q('.in-brief__action'), { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(2)' }, 1.1);

  // Privacy: the lock settles, then each promise ticks in.
  tl.fromTo(q('[data-in-lock]'), { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.6, ease: 'back.out(1.8)' }, 0.3);
  qa('[data-in-promise]').forEach((li, i) => {
    tl.fromTo(li, { opacity: 0, x: -14 }, { opacity: 1, x: 0, duration: 0.45 }, 0.8 + i * 0.22)
      .fromTo(li.querySelector('.in-priv__tick'), { scale: 0 }, { scale: 1, duration: 0.35, ease: 'back.out(2.5)' }, 0.95 + i * 0.22);
  });

  // Held at the start until in view; played from the beginning each time it comes into view.
  tl.progress(0).pause();
  ScrollTrigger.create({
    trigger: section.querySelector('.insights__grid'),
    start: 'top 80%',
    end: 'bottom top',
    onEnter: () => tl.restart(),
    onEnterBack: () => tl.restart(),
  });
}
