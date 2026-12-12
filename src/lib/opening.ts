/**
 * Sections that open the way the chapters do (src/lib/chapter.ts): the section holds still while its headline,
 * extra large and centred in the view, settles into its place; the rest of the section rises in beneath it. Played
 * by the scroll, in both directions.
 * A headline opts in with `data-open`. Its opening size is the chapters' own (as large as the view allows), never
 * wider than the page. The headline is scaled, not resized, so nothing else on the page moves while it settles.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initOpenings() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const header = document.querySelector<HTMLElement>('.header');

  document.querySelectorAll<HTMLElement>('[data-open]').forEach((title) => {
    const section = title.closest('section')!;
    const wrap = title.closest<HTMLElement>('.wrap')!;
    const rest = [...wrap.children].filter((c) => c !== title);
    const lines = [...title.children] as HTMLElement[];
    gsap.set(title, { transformOrigin: getComputedStyle(title).textAlign === 'center' ? '50% 50%' : '0% 50%' });

    // How much larger it opens: the chapters' opening size, at most the width of the page.
    const scale = () => {
      const size = parseFloat(getComputedStyle(title).fontSize);
      const big = Math.min(innerWidth * 0.135, innerHeight * 0.24);
      const cs = getComputedStyle(wrap);
      const room = wrap.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      // The text's own width (the lines are full-width blocks), at the headline's resting scale.
      const now = Number(gsap.getProperty(title, 'scale')) || 1;
      const width = Math.max(
        ...lines.map((l) => {
          const r = document.createRange();
          r.selectNodeContents(l);
          return r.getBoundingClientRect().width / now;
        }),
      );
      return Math.max(1, Math.min(big / size, (room * 0.98) / width));
    };
    // How far down it opens: centred in the view below the header, with the section's top at the top of the view.
    const lift = () => {
      const prev = title.style.transform;
      title.style.transform = 'none';
      const t = title.getBoundingClientRect().top - section.getBoundingClientRect().top;
      title.style.transform = prev;
      const below = header?.offsetHeight ?? 0;
      return (below + innerHeight) / 2 - (t + title.offsetHeight / 2);
    };

    const tl = gsap.timeline();
    tl.fromTo(title, { scale, y: lift }, { scale: 1, y: 0, duration: 1, ease: 'power2.inOut' }, 0).fromTo(
      rest,
      { opacity: 0, y: 80 },
      { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out', stagger: 0.05 },
      0.5,
    );

    ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: () => `+=${innerHeight * 0.9}`,
      pin: true,
      scrub: 1,
      animation: tl,
      invalidateOnRefresh: true,
    });
  });
}
