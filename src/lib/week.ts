/**
 * The This week chapter (see Week.astro): a loop chapter, its film playing by itself once the title has settled
 * (src/lib/chapter.ts). One run:
 * 1. the set-up sheet: Weekly Prep, then a prep style, are tapped;
 * 2. the sheet scrolls to the food: a recipe style and a cuisine are tapped, then Generate Plan;
 * 3. the plan is built (its steps tick off), the planner opens, and the week's dinners fly out of the phone into
 *    the empty week beside it, one day at a time;
 * 4. the dinners gather into a stack, the planner scrolls to the shopping list, four items are ticked off, and
 *    "Move to Kitchen" is tapped.
 * Positions are measured from the page, so it fits any screen, and re-measured when the layout changes.
 */
import { gsap } from 'gsap';
import { loopChapter } from './chapter';
import { phoneTaps } from './phone';

export function initWeek() {
  const section = document.querySelector<HTMLElement>('[data-week]');
  if (!section) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const q = <T extends Element = HTMLElement>(s: string, root: ParentNode = section) => root.querySelector<T>(s)!;
  const qa = <T extends Element = HTMLElement>(s: string, root: ParentNode = section) => [...root.querySelectorAll<T>(s)];

  const stage = q('[data-stage]');
  const phone = q('[data-wk-phone]');
  const touch = q('[data-wk-touch]');
  const scene = (name: string) => q(`[data-wk="${name}"]`);
  const narrow = () => matchMedia('(max-width: 860px)').matches;

  // ---- The starting state (without motion the page shows the planned week). Each run is rewound to it before
  // the next is built.
  gsap.set([scene('build'), scene('plan')], { autoAlpha: 0 });
  gsap.set(qa('[data-sel="start"]'), { opacity: 1 });
  gsap.set(qa('[data-card]'), { opacity: 0 });
  gsap.set(qa('[data-dot]'), { opacity: 0, scale: 0 });

  loopChapter(section, (tl) => {
    const tap = phoneTaps(tl, phone, touch);
    // A moment on the first screen before the first tap.
    const intro = 0.6;

    // A choice changes: the old one's "chosen" look fades as the new one's comes in.
    const choose = (from: Element | null, to: Element, t0: number) => {
      if (from) tl.to(from, { opacity: 0, duration: 0.15 }, t0);
      tl.to(to, { opacity: 1, duration: 0.15 }, t0);
    };
    const sel = (el: HTMLElement) => q('[data-sel]', el);

    // ---- 1. The style: Weekly Prep, then Cook Once, Eat Twice.
    const weekly = q('[data-horizon="1"]');
    tap(() => weekly, intro + 0.35);
    choose(sel(q('[data-horizon="0"]')), sel(weekly), intro + 0.5);
    const batch = q('[data-prep="0"]');
    tap(() => batch, intro + 0.95);
    choose(sel(q('[data-prep="1"]')), sel(batch), intro + 1.1);

    // ---- 2. The food: the sheet scrolls down to it; a recipe style, then a cuisine.
    const s2 = intro + 1.55;
    const scroller = q('[data-wk-scroll]');
    const vibe = q('[data-wk-vibe]');
    const toFood = () => -Math.min(vibe.offsetTop - 8, scroller.offsetHeight - scroller.parentElement!.clientHeight);
    tl.to(scroller, { y: toFood, duration: 0.6, ease: 'power2.inOut' }, s2);
    const pick = (attr: string, value: string, start: string, t0: number) => {
      const chip = q(`[data-${attr}="${value}"]`);
      tap(() => chip, t0, toFood);
      choose(q(`[data-${attr}="${start}"] .wk-chip__on`), q('.wk-chip__on', chip), t0 + 0.15);
    };
    pick('style', 'Balanced', 'Fit macros', s2 + 0.75);
    pick('flavor', 'Mediterranean', 'No preference', s2 + 1.2);
    tap(() => q('[data-generate]'), s2 + 1.7);

    // ---- 3. Built: the steps tick off, the planner opens, and the dinners fill the week.
    const s3 = s2 + 2.05;
    tl.to(scene('build'), { autoAlpha: 1, duration: 0.25 }, s3)
      .to(q('[data-wk-ring]'), { strokeDasharray: '100 100', duration: 1.3, ease: 'none' }, s3 + 0.15);
    qa('[data-build]').forEach((step, i) => {
      const t0 = s3 + 0.4 + i * 0.3;
      tl.to(step, { color: 'var(--ink)', duration: 0.15 }, t0)
        .to(q('.wk-build__dot', step), { backgroundColor: 'var(--accent)', borderColor: 'var(--accent)', color: 'var(--accent-ink)', duration: 0.15 }, t0);
    });
    const open = s3 + 1.65;
    tl.set(scene('config'), { autoAlpha: 0 }, open + 0.3)
      .to(scene('build'), { autoAlpha: 0, duration: 0.25 }, open)
      .fromTo(scene('plan'), { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power3.out' }, open + 0.1)
      // The phone starts raised (on narrow screens it covers the stage while it is used) and lowers as the week
      // fills. Set here, in the timeline, so it holds when the scroll re-measures the page.
      .fromTo(stage, { '--k': 1 }, { '--k': 0, duration: 0.7, ease: 'power2.inOut', immediateRender: true }, open);

    // Each dinner, from the middle of the phone's screen to its slot (worked out in the slot's own, turned frame).
    const slots = qa('[data-slot]');
    const cards = qa('[data-card]');
    const centre = (el: Element) => {
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    };
    // Each slot's turn on the arc (set in Week.astro as --a / data-a).
    const turn = (i: number) => (Number(slots[i].dataset.a) * Math.PI) / 180;
    // A vector on the page, as seen inside slot i (which is turned by its angle).
    const local = (i: number, dx: number, dy: number) => {
      const a = -turn(i);
      return { x: dx * Math.cos(a) - dy * Math.sin(a), y: dx * Math.sin(a) + dy * Math.cos(a) };
    };
    const fromPhone = (i: number) => {
      const s = centre(slots[i]);
      const p = centre(phone);
      // On narrow screens the phone sits low while the week fills: the dinners rise from its top edge.
      const py = narrow() ? phone.getBoundingClientRect().top + stage.clientHeight * 0.12 : p.y;
      return local(i, p.x - s.x, py - s.y);
    };
    // Unhurried: each dinner gets its moment as it lands.
    const deal = 0.32;
    cards.forEach((card, i) => {
      const t0 = open + 0.45 + i * deal;
      tl.fromTo(
        card,
        { opacity: 0, x: () => fromPhone(i).x, y: () => fromPhone(i).y, scale: 0.25, rotation: () => (-turn(i) * 180) / Math.PI },
        { opacity: 1, x: 0, y: 0, scale: 1, rotation: 0, duration: 0.75, ease: 'power3.out' },
        t0,
      )
        .to(q(`[data-dot="${i}"]`), { opacity: 1, scale: 1, duration: 0.2, ease: 'back.out(2)' }, t0 + 0.3);
    });

    // ---- 4. The shopping list: the week gathers into a stack; the planner scrolls to the list; items are ticked.
    const s4 = open + 0.45 + 7 * deal + 1.3;
    const stackAt = () => centre(slots[3]);
    cards.forEach((card, i) => {
      tl.to(
        card,
        {
          x: () => { const s = centre(slots[i]); const c = stackAt(); return local(i, c.x - s.x, c.y - s.y).x + (i - 3) * 2; },
          y: () => { const s = centre(slots[i]); const c = stackAt(); return local(i, c.x - s.x, c.y - s.y).y - i * 2; },
          rotation: () => (-turn(i) * 180) / Math.PI + (i - 3) * 1.6,
          duration: 0.6,
          ease: 'power2.inOut',
        },
        s4 + (6 - i) * 0.03,
      );
    });
    tl.to(stage, { '--k': 1, duration: 0.7, ease: 'power2.inOut' }, s4);

    const planScroll = q('[data-wk-plan-scroll]');
    const grocery = q('[data-wk-grocery]');
    const toList = () => -Math.min(grocery.offsetTop - 4, planScroll.offsetHeight - planScroll.parentElement!.clientHeight);
    tl.to(planScroll, { y: toList, duration: 0.7, ease: 'power2.inOut' }, s4 + 0.2);

    const ticked = [0, 1, 2, 3];
    const counter = { n: 0 };
    const moveLabel = q('[data-move-label]');
    const showMove = () => {
      const n = Math.round(counter.n);
      moveLabel.textContent = (n === 1 ? moveLabel.dataset.one! : moveLabel.dataset.many!).replace('{n}', String(n));
    };
    showMove();
    ticked.forEach((k, j) => {
      const t0 = s4 + 1.1 + j * 0.32;
      tap(() => q(`[data-item="${k}"] .wk-item__box`), t0, toList);
      tl.to(q(`[data-tick="${k}"]`), { opacity: 1, duration: 0.12 }, t0 + 0.15)
        .to(q(`[data-strike="${k}"]`), { scaleX: 1, duration: 0.2, ease: 'power2.out' }, t0 + 0.15)
        .to(q(`[data-item="${k}"] .wk-item__text`), { opacity: 0.5, duration: 0.2 }, t0 + 0.15)
        .to(counter, { n: j + 1, duration: 0.01, onUpdate: showMove }, t0 + 0.15);
    });

    // Moved into the kitchen: the ticked items leave the list, and a note confirms it.
    const moveAt = s4 + 1.1 + ticked.length * 0.32 + 0.25;
    tap(() => q('[data-wk-move]'), moveAt, toList);
    const emptied = qa('.wk-aisle').filter((a) => qa('[data-item]', a).every((it) => ticked.includes(Number(it.dataset.item))));
    // What leaves the list when the move is tapped: the ticked items, any aisle they empty, and the button itself.
    // The planner scrolls on as they go, so the whole list stays in view, its foot resting just above the note that
    // confirms the move (which rises from the bottom of the screen).
    const outer = (el: HTMLElement) => { const cs = getComputedStyle(el); return el.offsetHeight + parseFloat(cs.marginTop) + parseFloat(cs.marginBottom); };
    const move = q('[data-wk-move]');
    const gone = () =>
      ticked.reduce((h, k) => h + outer(q(`[data-item="${k}"]`)), 0) +
      emptied.reduce((h, a) => h + outer(q('.wk-aisle__label', a)), 0) +
      outer(move);
    const toast = q('[data-wk-toast]');
    const toastRoom = () => scene('plan').clientHeight - toast.offsetTop;
    tl.to(planScroll, { y: () => Math.min(0, toList() + gone() - toastRoom()), duration: 0.5, ease: 'power2.inOut' }, moveAt + 0.4);
    tl.to(emptied.map((a) => q('.wk-aisle__label', a)), { height: 0, marginTop: 0, marginBottom: 0, opacity: 0, duration: 0.35, ease: 'power2.inOut' }, moveAt + 0.35);
    tl.to(ticked.map((k) => q(`[data-item="${k}"]`)), { height: 0, paddingTop: 0, paddingBottom: 0, opacity: 0, duration: 0.35, stagger: 0.05, ease: 'power2.inOut' }, moveAt + 0.35)
      .to(move, { opacity: 0, height: 0, marginTop: 0, paddingTop: 0, paddingBottom: 0, duration: 0.35, ease: 'power2.inOut' }, moveAt + 0.4)
      .fromTo(toast, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.3 }, moveAt + 0.45)
      // The finished week holds a moment before the next run.
      .to({}, { duration: 2.2 });
  });
}
