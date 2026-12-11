/**
 * The Every day chapter (see Everyday.astro): a loop chapter, playing by itself while on screen (src/lib/chapter.ts).
 * One run, one plate built from start to finish:
 * 1. search: the recent foods give way as "greek yog" is typed; the first match is tapped onto the plate and its
 *    portion stepped up (the numbers and bars scale); the yogurt lifts out beside the phone with its numbers, and
 *    settles back onto the plate;
 * 2. "Scan barcode" (on the same screen) opens the scanner; the bar is snapped, its match appears; the bar lifts out
 *    with its Nutrition Facts, settles back, "Add to Plate" puts it under the yogurt, and "Save this plate" saves it;
 * 3. Today: the day so far (breakfast, lunch), and the saved plate joining it as the afternoon snack; the totals
 *    count up, and the day's summary lifts out beside the phone.
 * Each run is built fresh from the current layout, so every run matches the first. On narrow screens nothing lifts
 * out (the phone fills the stage); the screens tell it alone.
 */
import { gsap } from 'gsap';
import { loopChapter, words } from './chapter';
import { phoneTaps } from './phone';

export function initEveryday() {
  const section = document.querySelector<HTMLElement>('[data-everyday]');
  if (!section) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const q = <T extends Element = HTMLElement>(s: string, root: ParentNode = section) => root.querySelector<T>(s)!;
  const qa = <T extends Element = HTMLElement>(s: string, root: ParentNode = section) => [...root.querySelectorAll<T>(s)];

  const stage = q('[data-stage]');
  const phone = q('[data-ed-phone]');
  const touch = q('[data-ed-touch]');
  const scene = (name: string) => q(`[data-ed="${name}"]`);
  const narrow = () => matchMedia('(max-width: 860px)').matches;

  // Where something appears on the stage (as seen, so the phone's tilt counts).
  const box = (el: Element) => {
    const r = el.getBoundingClientRect();
    const s = stage.getBoundingClientRect();
    return { x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height };
  };

  // A number shown in the phone, counted from one value to another.
  const counter = (el: HTMLElement, from: number) => {
    const c = { v: from };
    el.textContent = String(from);
    return { c, show: () => (el.textContent = String(Math.round(c.v))) };
  };

  loopChapter(section, (tl) => {
    const tap = phoneTaps(tl, phone, touch);

    // ---- The starting state of each run.
    const typed = q('[data-ed-typed]');
    const text = typed.dataset.text ?? '';
    typed.textContent = '';
    gsap.set(touch, { opacity: 0 });
    gsap.set(scene('search'), { autoAlpha: 0 });
    gsap.set([scene('barcode'), scene('today')], { autoAlpha: 0 });
    gsap.set(q('.ed-sheet'), { yPercent: 100 });
    gsap.set(q('[data-ed-hint]'), { opacity: 1 });
    gsap.set(q('[data-ed-caret]'), { opacity: 0 });
    gsap.set(qa('.ed-status > span'), { opacity: 0 });
    gsap.set([q('[data-ed-recent]'), q('[data-ed-matches]')], { autoAlpha: 1, y: 0 });
    gsap.set(qa('[data-ed-result]'), { opacity: 0, y: 12 });
    gsap.set(q('[data-ed-plate]'), { autoAlpha: 0, y: 16 });
    gsap.set(q('[data-ed-plate-bar]'), { height: 0, opacity: 0 });
    gsap.set(qa('[data-ed-item]'), { opacity: 0, visibility: 'visible' });
    gsap.set(qa('[data-ed-item] .ed-tag'), { opacity: 0 });
    gsap.set(q('[data-ed-reveal]'), { height: 0, opacity: 0 });
    gsap.set(q('[data-ed-snap]'), { opacity: 1, scale: 1 });
    gsap.set(q('[data-ed-line]'), { opacity: 0, top: '16%' });
    gsap.set(q('[data-ed-flash]'), { opacity: 0 });

    // The plate's numbers, stepped from the first portion to the one eaten.
    const plate = q('[data-ed-plate]');
    const from: Record<string, number> = JSON.parse(plate.dataset.from!);
    const to: Record<string, number> = JSON.parse(plate.dataset.to!);
    const step = [
      { ...counter(q('[data-ed-g]'), from.g), k: 'g' },
      { ...counter(q('[data-ed-kcal]'), from.kcal), k: 'kcal' },
      ...['p', 'c', 'f'].map((k) => ({ ...counter(q(`[data-ed-plate-n="${k}"]`), from[k]), k })),
    ];

    // The day: what was logged before (shown from the start), and the plate being saved (joins at the end).
    const meals = qa('[data-ed-meal]');
    const saved = meals.find((m) => m.hasAttribute('data-saved'))!;
    const nutrition = (m: HTMLElement): Record<string, number> => JSON.parse(m.dataset.nutrition!);
    const before: Record<string, number> = { kcal: 0, p: 0, c: 0, f: 0 };
    meals.filter((m) => m !== saved).forEach((m) => { for (const k in before) before[k] += nutrition(m)[k]; });
    const after = { ...before };
    for (const k in after) after[k] += nutrition(saved)[k];
    const totals = qa('[data-ed-total]').map((el) => ({ key: el.dataset.edTotal!, goal: Number(el.dataset.goal), ...counter(el, before[el.dataset.edTotal!]) }));
    gsap.set(meals, { opacity: 1, y: 0 });
    gsap.set(saved, { opacity: 0, y: 14 });
    const ringEl = q('[data-ed-ring]');
    const circ = Number(ringEl.dataset.circ);
    totals.forEach(({ key, goal }) => {
      if (key === 'kcal') gsap.set(ringEl, { strokeDasharray: `${(before.kcal / goal) * circ} ${circ}` });
      else gsap.set(q(`[data-ed-fill="${key}"]`), { scaleX: Math.min(1, before[key] / goal) });
    });

    // Lifts out: from its place in the phone into the open stage beside it, centred there and facing forward at
    // full size, with its card. With `hold`, it settles back to exactly where it came from after that long.
    const lift = (item: HTMLElement, source: HTMLElement, at: number, hold: number | null) => {
      if (narrow()) return;
      const s = box(source);
      const w = item.offsetWidth;
      const h = item.offsetHeight;
      const tag = item.querySelector<HTMLElement>('.ed-tag');
      // The whole of it (the picture and the card under it, centred on each other), set close beside the phone with
      // a clear gap, never touching it, and centred top to bottom.
      const tall = tag ? h * 0.94 + tag.offsetHeight : h;
      const wide = Math.max(w, tag?.offsetWidth ?? 0);
      const gap = 28;
      const open = box(phone).x;
      const home = { x: s.x + s.w / 2 - w / 2, y: s.y + s.h / 2 - h / 2, scale: Math.min(s.w / w, s.h / h) };
      tl.fromTo(item, { opacity: 0, ...home }, { opacity: 1, x: Math.max(0, open - gap - wide / 2 - w / 2), y: (stage.clientHeight - tall) / 2, scale: 1, duration: 0.65, ease: 'back.out(1.2)' }, at);
      if (tag) tl.fromTo(tag, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.3 }, at + 0.5);
      if (hold === null) return;
      if (tag) tl.to(tag, { opacity: 0, duration: 0.15 }, at + 0.65 + hold);
      tl.to(item, { ...home, duration: 0.5, ease: 'power2.inOut' }, at + 0.7 + hold).to(item, { opacity: 0, duration: 0.1 }, at + 1.15 + hold);
    };

    // ---- 1. Search.
    tl.to(scene('search'), { autoAlpha: 1, duration: 0.35 }, 0);
    tap(() => q('[data-ed-field]'), 0.3);
    tl.to(q('[data-ed-hint]'), { opacity: 0, duration: 0.1 }, 0.5).to(q('[data-ed-caret]'), { opacity: 1, duration: 0.1 }, 0.5);
    const typing = { n: 0 };
    tl.to(typing, { n: text.length, duration: 0.9, ease: 'none', onUpdate: () => (typed.textContent = text.slice(0, Math.round(typing.n))) }, 0.55);
    // The recent foods stay until the matches replace them (no empty moment between).
    tl.to(q('[data-ed-recent]'), { autoAlpha: 0, y: -10, duration: 0.3, ease: 'power2.in' }, 1.3)
      .to(q('[data-ed-searching]'), { opacity: 1, duration: 0.15 }, 1.6)
      .to(q('[data-ed-searching]'), { opacity: 0, duration: 0.15 }, 1.9)
      .to(q('[data-ed-tip]'), { opacity: 1, duration: 0.15 }, 1.95)
      .to(qa('[data-ed-result]'), { opacity: 1, y: 0, duration: 0.35, stagger: 0.1, ease: 'power3.out' }, 1.95);
    tap(() => q('[data-ed-result="0"]'), 2.75);
    tl.to(q('[data-ed-caret]'), { opacity: 0, duration: 0.1 }, 2.9)
      .to(q('[data-ed-matches]'), { autoAlpha: 0, y: -12, duration: 0.3, ease: 'power2.in' }, 2.95)
      .to(plate, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power3.out' }, 3.15);
    tap(() => q('[data-ed-plus]'), 3.75);
    step.forEach(({ k, c, show }) => tl.to(c, { v: to[k], duration: 0.5, ease: 'power2.out', onUpdate: show }, 3.9));
    ['p', 'c', 'f'].forEach((k) =>
      tl.fromTo(q(`[data-ed-plate-fill="${k}"]`), { scaleX: Math.min(1, from[k] / 25) }, { scaleX: Math.min(1, to[k] / 25), duration: 0.5 }, 3.9),
    );
    lift(q('[data-ed-item="yogurt"]'), q('[data-ed-plate-art] img'), 4.45, 0.75);

    // ---- 2. "Scan barcode", on the same screen, opens the scanner.
    const s2 = 6.2;
    tap(() => q('[data-ed-scan]'), s2 - 0.35);
    tl.to(scene('barcode'), { autoAlpha: 1, duration: 0.25 }, s2).to(q('.ed-sheet'), { yPercent: 0, duration: 0.5, ease: 'power3.out' }, s2);
    tap(() => q('[data-ed-snap]'), s2 + 0.75);
    tl.to(q('[data-ed-line]'), { opacity: 1, duration: 0.1 }, s2 + 0.95)
      .to(q('[data-ed-line]'), { top: '66%', duration: 0.4, ease: 'sine.inOut', yoyo: true, repeat: 1 }, s2 + 0.95)
      .to(q('[data-ed-line]'), { opacity: 0, duration: 0.1 }, s2 + 1.75)
      .to(q('[data-ed-flash]'), { opacity: 0.85, duration: 0.06, ease: 'none' }, s2 + 1.8)
      .to(q('[data-ed-flash]'), { opacity: 0, duration: 0.3 }, s2 + 1.86)
      .to(q('[data-ed-snap]'), { opacity: 0, scale: 0.8, duration: 0.2 }, s2 + 1.9)
      // The sheet grows upwards to show the match and its button.
      .to(q('[data-ed-reveal]'), { height: 'auto', opacity: 1, duration: 0.45, ease: 'power3.out' }, s2 + 1.95);
    lift(q('[data-ed-item="bar"]'), q('[data-ed-view-bar] img'), s2 + 2.3, 1.1);
    const addAt = s2 + 4.25;
    tap(() => q('[data-ed-add]'), addAt);
    // Onto the plate, under the yogurt; then the plate is saved.
    tl.to(q('.ed-sheet'), { yPercent: 100, duration: 0.4, ease: 'power2.in' }, addAt + 0.3)
      .to(scene('barcode'), { autoAlpha: 0, duration: 0.2 }, addAt + 0.55)
      .to(q('[data-ed-plate-bar]'), { height: 'auto', opacity: 1, duration: 0.45, ease: 'power3.out' }, addAt + 0.65);
    tap(() => q('[data-ed-save]'), addAt + 1.35);

    // ---- 3. Today: the saved plate joins the day, the totals count up, and the day lifts out beside the phone.
    const s3 = addAt + 1.8;
    tl.to(scene('search'), { autoAlpha: 0, duration: 0.25 }, s3).fromTo(scene('today'), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power3.out' }, s3);
    const joins = s3 + 0.55;
    tl.to(saved, { opacity: 1, y: 0, duration: 0.4, ease: 'power3.out' }, joins);
    totals.forEach(({ key, goal, c, show }) => {
      tl.to(c, { v: after[key], duration: 0.7, ease: 'power2.out', onUpdate: show }, joins + 0.2);
      if (key === 'kcal') tl.to(ringEl, { strokeDasharray: `${(after[key] / goal) * circ} ${circ}`, duration: 0.7, ease: 'power2.out' }, joins + 0.2);
      else tl.to(q(`[data-ed-fill="${key}"]`), { scaleX: Math.min(1, after[key] / goal), duration: 0.7, ease: 'power2.out' }, joins + 0.2);
    });
    lift(q('[data-ed-item="day"]'), q('.ed-day'), joins + 1.0, null);

    // ---- The words, in time with the film. Then a pause on the finished day, and a soft hand-over to the next run.
    words(section, tl, [[0, s2, s3]], null);
    const end = joins + 3.4;
    tl.to([scene('today'), q('[data-ed-item="day"]')], { autoAlpha: 0, duration: 0.4 }, end)
      .to([q('[data-phrase="0-1"]'), q('[data-phrase="0-2"]')], { opacity: 0.3, filter: 'blur(2.5px)', duration: 0.4 }, end)
      .to(q('[data-phrase="0-0"]'), { opacity: 1, filter: 'blur(0px)', duration: 0.4 }, end)
      .to({}, { duration: 0.2 });
  });
}
