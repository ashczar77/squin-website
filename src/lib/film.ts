/**
 * The hero film, on a loop while the phone is on screen: the camera reads the plate, the result opens, and a
 * thumb scrolls through it like a real app (energy, macros, each food, vitamins and minerals, fullness and the
 * coach), then taps Save.
 *
 * Each loop is built fresh from the current layout, so every run is identical to the first. A swipe moves the
 * finger and the page by exactly the same distance, at the same time; long scrolls become two swipes.
 * With reduced motion the scanner simply rests.
 */
import { gsap } from 'gsap';

export function initFilm() {
  const phone = document.querySelector<HTMLElement>('[data-film]');
  if (!phone) return;
  phone.classList.add('is-scan');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const q = <T extends Element = HTMLElement>(s: string) => phone.querySelector<T>(s)!;
  const qa = <T extends Element = HTMLElement>(s: string, root: Element = phone) => [...root.querySelectorAll<T>(s)];

  const screen = q('.phone__screen');
  const scan = q('[data-scene="scan"]');
  const line = q('[data-scan-line]');
  const flash = q('[data-flash]');
  const result = q('[data-scene="result"]');
  const track = q('[data-track]');
  const touch = q('[data-touch]');
  const part = (name: string) => q(`[data-rs="${name}"]`);
  const ring = q<SVGCircleElement>('[data-ring]');
  const saveLabel = q('.rs__save-label');
  const saveDone = q('.rs__save-done');

  let tl: gsap.core.Timeline | null = null;
  let visible = false;

  // Theme-aware values (light and dark differ), read from the page's colour settings when used.
  const themeVar = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

  // ---- Pop-out: a card lifts out of the phone into a layer above it, plays its moment, then lands back.
  // The real card moves (not a copy), so its fills and counters keep playing. A soft gap holds its place.
  const layer = document.querySelector<HTMLElement>('[data-pop-layer]');
  const device = phone.closest<HTMLElement>('.hero__device');
  const holder = document.createElement('div');
  holder.className = 'pop-holder';
  const gap = document.createElement('div');
  const lifted = { card: null as HTMLElement | null, tilt: { x: 5, y: -14, z: 1.5 }, toCentre: 0 };

  const lift = (card: HTMLElement) => {
    if (!layer) return;
    const narrow = matchMedia('(max-width: 920px)').matches;
    lifted.tilt = narrow ? { x: 4, y: -8, z: 1 } : { x: 5, y: -14, z: 1.5 };
    const r = card.getBoundingClientRect();
    const stage = layer.getBoundingClientRect();
    const sw = screen.clientWidth;
    const cw = card.offsetWidth;
    const ch = card.offsetHeight;
    // Keep the card's place in the screen.
    gap.style.cssText = `height:${ch}px;border-radius:${sw * 0.06}px;background:var(--wash);opacity:.55`;
    card.before(gap);
    // The holder measures like the phone screen, so the card keeps its exact size and proportions.
    holder.style.width = `${sw}px`;
    holder.style.padding = `0 ${(sw - cw) / 2}px`;
    holder.style.left = `${r.left - stage.left + r.width / 2 - sw / 2}px`;
    holder.style.top = `${r.top - stage.top + r.height / 2 - ch / 2}px`;
    holder.append(card);
    layer.append(holder);
    lifted.card = card;
    // How far to move so the card ends up level with the middle of the phone.
    const phoneBox = (device ?? phone).getBoundingClientRect();
    lifted.toCentre = phoneBox.top + phoneBox.height / 2 - (r.top + r.height / 2);
    gsap.set(holder, { transformPerspective: 1600, rotationX: lifted.tilt.x, rotationY: lifted.tilt.y, rotation: lifted.tilt.z, x: 0, y: 0, scale: 1 });
    device?.setAttribute('data-dimmed', '');
  };

  const land = () => {
    const card = lifted.card;
    if (!card) return;
    gap.replaceWith(card);
    holder.remove();
    gsap.set(holder, { clearProps: 'transform' });
    lifted.card = null;
    device?.removeAttribute('data-dimmed');
  };

  const popOut = (t: gsap.core.Timeline, card: HTMLElement) => {
    const narrow = () => matchMedia('(max-width: 920px)').matches;
    t.call(() => lift(card))
      .to(holder, {
        rotationX: 0,
        rotationY: 0,
        rotation: 0,
        // Out towards the open space beside the phone on wide screens; straight up and forward on narrow ones.
        x: () => (narrow() ? 0 : -screen.clientWidth * 0.72),
        y: () => (narrow() ? -card.offsetHeight * 0.2 : lifted.toCentre),
        scale: () => (narrow() ? 1.12 : 1.6),
        duration: 0.85,
        ease: 'power3.out',
      })
      .to(screen, { filter: () => themeVar('--film-dim-on'), duration: 0.6 }, '<');
  };

  const popIn = (t: gsap.core.Timeline) => {
    t.to(holder, {
      rotationX: () => lifted.tilt.x,
      rotationY: () => lifted.tilt.y,
      rotation: () => lifted.tilt.z,
      x: 0,
      y: 0,
      scale: 1,
      duration: 0.7,
      ease: 'power3.inOut',
    })
      .to(screen, { filter: () => themeVar('--film-dim-off'), duration: 0.5 }, '<0.2')
      .call(land);
  };

  const build = () => {
    tl?.kill();
    land();
    gsap.set(screen, { filter: themeVar('--film-dim-off') });
    const w = screen.clientWidth;
    const h = screen.clientHeight;
    const touchSize = w * 0.13;
    const maxScroll = Math.max(0, track.scrollHeight - h);
    // Where the page must be scrolled to (in px) to show a section just under the status bar.
    const stop = (el: HTMLElement) => Math.min(maxScroll, Math.max(0, el.offsetTop - w * 0.17));

    // Put everything back to the start.
    gsap.set(scan, { autoAlpha: 1, scale: 1 });
    gsap.set(result, { autoAlpha: 0 });
    gsap.set(track, { y: 0 });
    gsap.set(touch, { autoAlpha: 0, y: 0, scale: 1 });
    gsap.set(qa('[data-fill]'), { scaleY: 0 });
    gsap.set(qa('[data-grow]'), { scaleX: 0 });
    gsap.set(qa('[data-row]'), { autoAlpha: 1, x: 0 });
    gsap.set(qa('[data-swatch]'), { scaleY: 0 });
    gsap.set(ring, { strokeDashoffset: 100 });
    gsap.set(part('coach'), { autoAlpha: 0, y: 16, scale: 0.97 });
    gsap.set(part('save'), { scale: 1 });
    gsap.set(saveLabel, { autoAlpha: 1 });
    gsap.set(saveDone, { autoAlpha: 0 });
    gsap.set(line, { top: '4%' });
    gsap.set(flash, { opacity: 0 });
    phone.classList.add('is-scan');

    const t = gsap.timeline({ paused: true, onComplete: () => restart() });
    tl = t;

    // Numbers that count up from zero, each with its own state for this run.
    const counters = qa('[data-count]').map((el) => ({ el, to: Number(el.dataset.count), v: 0 }));
    counters.forEach((c) => (c.el.textContent = '0'));
    const countIn = (root: HTMLElement, at: string, duration = 1.2) => {
      for (const c of counters.filter((c) => root.contains(c.el))) {
        t.to(c, { v: c.to, duration, ease: 'power2.out', onUpdate: () => (c.el.textContent = String(Math.round(c.v))) }, at);
      }
    };

    // Scrolling: the finger touches down, drags up by exactly the distance the page moves, then lifts.
    // A long scroll is split into swipes of at most about half the screen, as a person would.
    let scrolled = 0;
    const scrollTo = (el: HTMLElement) => {
      const target = stop(el);
      let remaining = target - scrolled;
      const steps = Math.max(1, Math.ceil(remaining / (h * 0.5)));
      const each = remaining / steps;
      for (let i = 0; i < steps; i++) {
        const from = scrolled;
        const to = from + each;
        const startY = h * 0.74 - touchSize / 2;
        t.set(touch, { y: startY, scale: 0.85 })
          .to(touch, { autoAlpha: 1, scale: 1, duration: 0.14, ease: 'power1.out' })
          .addLabel('drag')
          .to(touch, { y: startY - each, duration: 0.6, ease: 'power2.inOut' }, 'drag')
          .to(track, { y: -to, duration: 0.6, ease: 'power2.inOut' }, 'drag')
          .to(touch, { autoAlpha: 0, scale: 0.9, duration: 0.14 })
          .to({}, { duration: 0.12 });
        scrolled = to;
        remaining -= each;
      }
    };

    // 1. The camera sweeps the plate, then the shutter.
    t.to(line, { top: '80%', duration: 1.05, ease: 'sine.inOut', yoyo: true, repeat: 1 }, 0.2)
      .to(flash, { opacity: 0.85, duration: 0.08, ease: 'none' })
      .to(flash, { opacity: 0, duration: 0.35 })
      .call(() => phone.classList.remove('is-scan'), [], '<')
      .to(scan, { autoAlpha: 0, scale: 1.06, duration: 0.5, ease: 'power2.inOut' }, '<')
      .to(result, { autoAlpha: 1, duration: 0.4 }, '<0.05');

    // 2. Energy.
    t.addLabel('energy', '+=0.2');
    countIn(part('energy'), 'energy');
    t.to(qa('[data-grow]', part('energy')), { scaleX: 1, duration: 1.2, ease: 'power2.out' }, 'energy').to({}, { duration: 0.4 });

    // 3. Macros: the card lifts out of the phone, the cylinders fill while it is out, then it lands back.
    scrollTo(part('macros'));
    const macroCard = q('[data-pop]');
    const macroFills = qa('[data-fill]', macroCard);
    popOut(t, macroCard);
    t.addLabel('macros', '-=0.25');
    t.to(macroFills, {
      scaleY: (_i: number, el: HTMLElement) => Number(el.dataset.fill),
      duration: 1.4,
      ease: 'power2.inOut',
      stagger: 0.1,
    }, 'macros');
    countIn(macroCard, 'macros', 1.5);
    t.to({}, { duration: 0.9 });
    popIn(t);
    t.to({}, { duration: 0.2 });

    // 4. Each food.
    scrollTo(part('foods'));
    t.addLabel('foods');
    // The list is already there (as in the app); each food's colour tag grows in and its calories count up.
    t.to(qa('[data-swatch]', part('foods')), { scaleY: 1, duration: 0.5, ease: 'power3.out', stagger: 0.15 }, 'foods');
    countIn(part('foods'), 'foods', 1);
    t.to({}, { duration: 0.9 });

    // 5. Vitamins and minerals.
    scrollTo(part('micros'));
    t.addLabel('micros');
    t.to(qa('[data-grow]', part('micros')), { scaleX: 1, duration: 1, ease: 'power2.out', stagger: 0.09 }, 'micros');
    countIn(part('micros'), 'micros', 1.1);
    t.to({}, { duration: 0.8 });

    // 6. Fullness and the coach.
    scrollTo(part('fullness'));
    t.addLabel('fullness');
    t.to(ring, { strokeDashoffset: 100 - Number(ring.dataset.ring), duration: 1.2, ease: 'power2.out' }, 'fullness');
    countIn(part('fullness'), 'fullness');
    t.to(part('coach'), { autoAlpha: 1, y: 0, scale: 1, duration: 0.6, ease: 'back.out(1.6)' }, 'fullness+=0.7').to({}, { duration: 0.6 });

    // 7. Save: scroll to the end, a tap, confirmed.
    scrollTo(part('save'));
    const save = part('save');
    const tapY = save.offsetTop + save.offsetHeight / 2 - scrolled - touchSize / 2;
    t.set(touch, { y: tapY, scale: 0.85 })
      .to(touch, { autoAlpha: 1, scale: 1, duration: 0.14 })
      .to(save, { scale: 0.95, duration: 0.12, ease: 'power2.in' })
      .to(save, { scale: 1, duration: 0.3, ease: 'back.out(3)' })
      .to(touch, { autoAlpha: 0, duration: 0.2 }, '<')
      .to(saveLabel, { autoAlpha: 0, duration: 0.15 }, '<')
      .fromTo(saveDone, { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 0.4, ease: 'back.out(2.5)' }, '<0.05');

    // Hold, then back to the camera for the next run.
    t.to({}, { duration: 1.6 })
      .call(() => phone.classList.add('is-scan'))
      .to(scan, { autoAlpha: 1, scale: 1, duration: 0.5, ease: 'power2.inOut' })
      .to({}, { duration: 0.3 });

    // For testing: how long one run lasts.
    phone.dataset.filmLength = t.duration().toFixed(2);
    if (visible) t.play();
  };

  const restart = () => build();

  // Rebuild when the phone changes size (distances change).
  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(build, 200);
  }, { passive: true });

  // Play only while the phone is on screen.
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (!tl) build();
    if (visible) tl?.play();
    else tl?.pause();
  }, { threshold: 0.25 }).observe(phone);
}
