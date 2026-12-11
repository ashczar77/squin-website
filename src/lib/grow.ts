/**
 * Big headlines that settle as their section comes in, so every section after the hero opens the way the scroll
 * chapters do: the headline arrives as large as the page allows and shrinks to its resting size as the visitor
 * scrolls it up to the top of the view. Scrubbed with the scroll, in both directions.
 *
 * A headline opts in with `data-grow` and a resting size in its CSS (`--rest`). Its opening size is worked out from
 * the page: up to 1.7 times the resting size, and never wider than the page's column. A value for `data-grow` (a
 * selector, within the same section) names parts that wait, unseen, until the headline has settled (a film beside
 * it, which the large headline would otherwise cross).
 * The scroll chapters (Tonight, This week) open their own way (src/lib/chapter.ts) and do not use this.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initGrowTitles() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  document.querySelectorAll<HTMLElement>('[data-grow]').forEach((title) => {
    const section = title.closest('section') ?? document.body;
    const wrap = title.closest<HTMLElement>('.wrap') ?? section;

    // Its opening size, from its resting one: as large as the column allows, at most 1.7 times.
    const measure = () => {
      const prev = title.style.getPropertyValue('--intro');
      title.style.setProperty('--intro', '0');
      const rest = parseFloat(getComputedStyle(title).fontSize);
      const width = title.scrollWidth;
      const cs = getComputedStyle(wrap);
      const room = wrap.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      title.style.setProperty('--big', `${Math.min(rest * 1.7, (rest * room * 0.97) / width)}px`);
      title.style.setProperty('--intro', prev);
    };
    measure();
    ScrollTrigger.addEventListener('refreshInit', measure);

    const tl = gsap.timeline();
    tl.fromTo(title, { '--intro': 1 }, { '--intro': 0, ease: 'power1.out', duration: 1 }, 0);
    const hide = title.dataset.grow ? section.querySelectorAll(title.dataset.grow) : [];
    if (hide.length) tl.fromTo(hide, { opacity: 0 }, { opacity: 1, ease: 'power1.in', duration: 0.6 }, 0.4);

    ScrollTrigger.create({
      trigger: title,
      start: 'top bottom',
      end: 'top 30%',
      scrub: 0.6,
      animation: tl,
      invalidateOnRefresh: true,
    });
  });
}
