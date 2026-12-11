/**
 * The Tonight chapter, played by the scroll (see Tonight.astro). One timeline, scrubbed across the section:
 * 1. a scan sweeps the fridge, then the cupboard (which comes to the front for its turn); each item is marked,
 *    lifts out with a fact, and flies into the phone's list, where the count goes up;
 * 2. the phone takes the stage, "Generate recipes" is tapped, and the recipe studio fills;
 * 3. the first recipe is tapped; its steps play, each reached with "Next step", ending on the plated dish.
 * The opening and the words are shared by every chapter (src/lib/chapter.ts).
 * Positions are measured from the page, so it fits any screen, and re-measured when the layout changes.
 */
import { gsap } from 'gsap';
import { chapter } from './chapter';
import { phoneTaps } from './phone';

export function initTonight() {
  const section = document.querySelector<HTMLElement>('[data-tonight]');
  if (!section) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const q = <T extends Element = HTMLElement>(s: string, root: ParentNode = section) => root.querySelector<T>(s)!;
  const qa = <T extends Element = HTMLElement>(s: string, root: ParentNode = section) => [...root.querySelectorAll<T>(s)];

  const { tl, intro, stage, tell, play } = chapter(section);
  const phone = q('[data-tn-phone]');
  const touch = q('[data-tn-touch]');
  const count = q('[data-count]');
  const scene = (name: string) => q(`[data-tk="${name}"]`);
  const photo = (name: string) => q(`[data-photo="${name}"]`);

  // Where something appears on the stage (as seen, so the phone's tilt counts): for the flights.
  const box = (el: Element) => {
    const r = el.getBoundingClientRect();
    const s = stage.getBoundingClientRect();
    return { x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height };
  };


  // The found items, photo by photo (fridge first), each in the order the scan reaches it (top to bottom).
  const order = ['fridge', 'pantry'];
  const found = qa('[data-spot]')
    .map((spot) => {
      const key = spot.dataset.spot!;
      return { key, from: spot.dataset.from!, spot, item: q(`[data-item="${key}"]`), chip: q(`[data-chip="${key}"]`), y: parseFloat(spot.style.top) };
    })
    .sort((a, b) => order.indexOf(a.from) - order.indexOf(b.from) || a.y - b.y);

  // The starting state (without motion the page simply shows the finished list).
  gsap.set(qa('[data-chip]'), { opacity: 0 });
  gsap.set([scene('recipes'), scene('cook')], { autoAlpha: 0 });
  gsap.set(qa('[data-recipe], [data-rx]'), { opacity: 0, y: 20 });
  gsap.set(qa('[data-ring]'), { strokeDasharray: '0 100' });
  gsap.set(qa('.tk__opt [data-after]'), { opacity: 0 });
  const counter = { n: 0 };
  const countLabel = q('[data-count-label]');
  const showCount = () => {
    const n = Math.round(counter.n);
    count.textContent = String(n);
    countLabel.textContent = (n === 1 ? countLabel.dataset.one : countLabel.dataset.many) ?? '';
  };
  showCount();

  const gap = 0.62; // between items
  let at = intro + 0.4;
  let landed = 0;
  let pantryAt = 0;

  // ---- 1. Each photo is read in turn.
  order.forEach((source) => {
    const items = found.filter((f) => f.from === source);
    const scan = q(`[data-scan="${source}"]`);

    if (source === 'pantry') {
      pantryAt = at;
      // The two swap places: the cupboard comes forward into the fridge's spot, the fridge steps back behind it.
      // Both stay within the photos' own area, clear of the phone, and fully visible.
      const fridgeEl = photo('fridge');
      const pantryEl = photo('pantry');
      tl.to(fridgeEl, { x: () => fridgeEl.offsetHeight * 0.2, y: () => fridgeEl.offsetHeight * 0.07, scale: 0.82, rotation: 4, transformOrigin: '0 0', duration: 0.8, ease: 'power2.inOut' }, at)
        .to(pantryEl, { x: () => -pantryEl.offsetLeft, y: () => -pantryEl.offsetTop, rotation: 0, scale: () => fridgeEl.offsetHeight / pantryEl.offsetHeight, transformOrigin: '0 0', duration: 0.8, ease: 'power2.inOut' }, at)
        .set(pantryEl, { zIndex: 3 }, at + 0.35)
        .set(fridgeEl, { zIndex: 1 }, at + 0.35);
      at += 0.9;
    }

    tl.set(scan, { opacity: 1, top: '0%' }, at - 0.4);
    items.forEach(({ spot, item, chip, y }, i) => {
      const t0 = at + i * gap;
      // The sweep reaches the item as it is found.
      tl.to(scan, { top: `${Math.max(0, y - 6)}%`, duration: i === 0 ? 0.4 : gap, ease: 'none' }, i === 0 ? t0 - 0.4 : t0 - gap);
      tl.fromTo(spot, { opacity: 0, scale: 0.8, xPercent: -50, yPercent: -50 }, { opacity: 1, scale: 1, duration: 0.22 }, t0);

      // Lifts out: from its place and size in the photo to full size, a little above, facing forward.
      const start = () => ({ s: box(spot), w: item.offsetWidth, h: item.offsetHeight });
      tl.fromTo(
        item,
        {
          opacity: 0,
          x: () => { const { s, w } = start(); return s.x + s.w / 2 - w / 2; },
          y: () => { const { s, h } = start(); return s.y + s.h / 2 - h / 2; },
          scale: () => { const { s, w } = start(); return s.w / w; },
        },
        {
          opacity: 1,
          x: () => { const { s, w } = start(); return gsap.utils.clamp(0, stage.clientWidth - w, s.x + s.w / 2 - w / 2); },
          y: () => { const { s, h } = start(); return gsap.utils.clamp(0, stage.clientHeight - h - 60, s.y + s.h / 2 - h / 2 - stage.clientHeight * 0.05); },
          scale: 1,
          duration: 0.34,
          ease: 'back.out(1.4)',
        },
        t0 + 0.1,
      );
      const tag = q('.tn-tag', item);
      tl.fromTo(tag, { opacity: 0, y: 10 }, { opacity: 1, y: 4, duration: 0.18 }, t0 + 0.32);

      // Into the phone: it shrinks onto its pill, which appears as it lands; the count goes up.
      landed += 1;
      tl.to(tag, { opacity: 0, duration: 0.12 }, t0 + 0.62)
        .to(spot, { opacity: 0, duration: 0.2 }, t0 + 0.62)
        .to(
          item,
          {
            x: () => { const c = box(chip); return c.x + c.w / 2 - item.offsetWidth / 2; },
            y: () => { const c = box(chip); return c.y + c.h / 2 - item.offsetHeight / 2; },
            scale: () => (box(chip).h * 2.2) / item.offsetWidth,
            duration: 0.5,
            ease: 'power2.inOut',
          },
          t0 + 0.64,
        )
        .to(item, { opacity: 0, duration: 0.08 }, t0 + 1.1)
        .fromTo(chip, { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.24, ease: 'back.out(2.2)' }, t0 + 1.04)
        .to(counter, { n: landed, duration: 0.01, onUpdate: showCount }, t0 + 1.06);
    });
    at += items.length * gap + 0.6;
    tl.to(scan, { opacity: 0, duration: 0.3 }, at - 0.6);
  });

  // The scan's verdict: each cuisine and style now says whether this kitchen can make it.
  const verdict = at - 0.2;
  qa('.tk__opt').forEach((row, i) => {
    const after = qa('[data-after]', row);
    if (!after.length) return;
    const t = verdict + i * 0.08;
    tl.to(q('.tk__opt-radio', row), { opacity: 0, scale: 0.6, duration: 0.18 }, t)
      .fromTo(after, { opacity: 0, y: 4 }, { opacity: 1, y: 0, duration: 0.24, stagger: 0.04 }, t + 0.06);
  });
  at += 0.4;

  // ---- 2. The phone takes the stage; the recipe studio.
  const beat2 = at + 0.3;
  tl.to(stage, { '--k': 1, duration: 0.8, ease: 'power2.inOut' }, beat2);
  const tap = phoneTaps(tl, phone, touch);

  tap(() => q('[data-generate]'), beat2 + 0.9);
  const toRecipes = beat2 + 1.3;
  tl.to(scene('kitchen'), { xPercent: -30, autoAlpha: 0, duration: 0.4, ease: 'power2.inOut' }, toRecipes)
    .fromTo(scene('recipes'), { xPercent: 100, autoAlpha: 1 }, { xPercent: 0, duration: 0.45, ease: 'power3.out' }, toRecipes)
    .to(qa('[data-rx]'), { opacity: 1, y: 0, duration: 0.28, stagger: 0.08 }, toRecipes + 0.25)
    .to(qa('[data-recipe]'), { opacity: 1, y: 0, duration: 0.3, stagger: 0.16 }, toRecipes + 0.5);
  qa('[data-ring]').forEach((ring, i) => {
    tl.to(ring, { strokeDasharray: `${ring.dataset.ring} 100`, duration: 0.5, ease: 'power2.out' }, toRecipes + 0.75 + i * 0.16);
  });

  // ---- 3. Cooking.
  const beat3 = toRecipes + 2.1;
  tap(() => q('[data-recipe="0"]'), beat3);
  const toCook = beat3 + 0.45;
  tl.to(scene('recipes'), { xPercent: -30, autoAlpha: 0, duration: 0.4, ease: 'power2.inOut' }, toCook)
    .fromTo(scene('cook'), { xPercent: 100, autoAlpha: 1 }, { xPercent: 0, duration: 0.45, ease: 'power3.out' }, toCook);
  const steps = qa('[data-step]');
  const segs = qa('[data-seg]');
  const next = () => q('[data-next]');
  steps.forEach((step, i) => {
    const t0 = toCook + 0.5 + i * 0.75;
    if (i > 0) {
      tap(next, t0 - 0.42);
      // The previous step leaves before the next arrives (never two at once).
      tl.to(steps[i - 1], { opacity: 0, y: -20, duration: 0.18, ease: 'power2.in' }, t0 - 0.2);
    }
    tl.fromTo(step, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.28 }, t0)
      .to(segs[i], { backgroundSize: '100% 100%', duration: 0.4, ease: 'none' }, t0);
  });
  const plated = toCook + 0.5 + steps.length * 0.75;
  tap(next, plated - 0.42);
  tl.to(next(), { opacity: 0, duration: 0.2 }, plated)
    .to(steps[steps.length - 1], { opacity: 0, y: -20, duration: 0.18, ease: 'power2.in' }, plated - 0.2)
    .fromTo(q('[data-done]'), { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.35 }, plated)
    .fromTo(q('[data-done] picture'), { scale: 1.12 }, { scale: 1, duration: 0.6 }, plated)
    .fromTo(q('.tk__logged'), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.25 }, plated + 0.35)
    .to({}, { duration: 0.8 });

  // ---- The words: each sentence comes sharp as the film shows it.
  tell([
    [intro, pantryAt, verdict],
    [beat2, toRecipes + 0.3, toRecipes + 0.9],
    [beat3, toCook + 0.5, toCook + 0.5 + 2 * 0.75],
  ]);
  play();
}
