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
import { initCylinders } from './glass';

export function initFilm() {
  const phone = document.querySelector<HTMLElement>('[data-film]');
  if (!phone) return;
  phone.classList.add('is-scan');
  const cylinders = initCylinders();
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

  // ---- Pop-out: a card lifts out of the phone, plays its moment, then lands back.
  // The pop-out layer holds a "ghost" of the phone's frame: same place, same size, same 3D tilt. The card moves
  // into it at exactly its own position, so the hand-over is invisible; it then turns to face the viewer and
  // comes forward, and on the way back returns to exactly the same position before it is handed back.
  // The real card moves (not a copy), so its fills and counters keep playing. A soft gap holds its place.
  const layer = document.querySelector<HTMLElement>('[data-pop-layer]');
  const device = phone.closest<HTMLElement>('.hero__device');
  const ghost = document.createElement('div');
  ghost.className = 'pop-ghost';
  const holder = document.createElement('div');
  holder.className = 'pop-holder';
  ghost.append(holder);
  const gap = document.createElement('div');
  const lifted = { card: null as HTMLElement | null, tilt: { x: 5, y: -14, z: 1.5, p: 1600 }, toCentre: 0, shadow: '' };
  // How much of the phone's tilt the lifted card still carries: 1 = exactly the phone's, 0 = facing the viewer.
  // Same functions, same order as the CSS on .hero__device, so 1 matches the phone exactly.
  const face = { t: 1 };
  const applyFace = () => {
    const { x, y, z, p } = lifted.tilt;
    ghost.style.transform = `perspective(${p}px) rotateY(${y * face.t}deg) rotateX(${x * face.t}deg) rotateZ(${z * face.t}deg)`;
  };
  const lifting = 'box-shadow: 0 40px 80px -30px rgba(10, 20, 14, 0.5), 0 16px 32px -16px rgba(10, 20, 14, 0.3)';

  // Where an element sits inside the phone screen, in the screen's own (untilted) pixels.
  const within = (el: HTMLElement) => {
    let x = 0;
    let y = 0;
    for (let n: HTMLElement | null = el; n && n !== screen; n = n.offsetParent as HTMLElement | null) {
      x += n.offsetLeft;
      y += n.offsetTop;
    }
    return { x, y };
  };

  const lift = (card: HTMLElement) => {
    if (!layer || !device) return;
    const narrow = matchMedia('(max-width: 920px)').matches;
    lifted.tilt = narrow ? { x: 4, y: -8, z: 1, p: 1400 } : { x: 5, y: -14, z: 1.5, p: 1600 };
    const sw = screen.clientWidth;
    const cw = card.offsetWidth;
    const ch = card.offsetHeight;
    const parentStyle = getComputedStyle(card.parentElement ?? card);
    const trackY = Number(gsap.getProperty(track, 'y')) || 0;

    // The ghost frame: exactly where the device is, with exactly its 3D transform.
    const ds = getComputedStyle(device);
    Object.assign(ghost.style, {
      left: `${device.offsetLeft}px`,
      top: `${device.offsetTop}px`,
      width: `${device.offsetWidth}px`,
      height: `${device.offsetHeight}px`,
      transformOrigin: ds.transformOrigin,
    });
    face.t = 1;
    applyFace();
    // The holder sits where the card sits on the screen, measured like the screen (so sizes are identical),
    // with the same base text size the card inherits there.
    const at = within(card);
    const top = phone.offsetTop + screen.offsetTop + at.y + trackY;
    Object.assign(holder.style, {
      // Content width = the screen's, so the card's screen-relative sizes (cqi) resolve exactly as in the phone.
      width: `${sw}px`,
      padding: '0',
      boxSizing: 'content-box',
      left: `${phone.offsetLeft + screen.offsetLeft}px`,
      top: `${top}px`,
      fontSize: parentStyle.fontSize,
      // As a ratio, so each element inside scales it to its own text size, as it does in the phone.
      lineHeight: String(parseFloat(parentStyle.lineHeight) / parseFloat(parentStyle.fontSize)),
      color: parentStyle.color,
    });
    // Every other inherited text setting, so nothing inside the card re-wraps (the layer sits in the hero,
    // whose headline styles would otherwise leak in).
    for (const prop of ['fontFamily', 'fontWeight', 'letterSpacing', 'wordSpacing', 'textAlign', 'textTransform', 'whiteSpace', 'textWrap', 'fontFeatureSettings', 'fontVariationSettings'] as const) {
      (holder.style as unknown as Record<string, string>)[prop] = (parentStyle as unknown as Record<string, string>)[prop];
    }
    // Keep the card's place in the screen.
    gap.style.cssText = `height:${ch}px;border-radius:${sw * 0.06}px;background:var(--wash);opacity:.55`;
    card.before(gap);
    gsap.set(card, { width: cw, marginLeft: at.x });
    holder.append(card);
    layer.append(ghost);
    lifted.card = card;
    lifted.shadow = getComputedStyle(card).boxShadow;
    // How far to move (in the phone's own frame) so the card ends up level with the middle of the phone.
    lifted.toCentre = phone.offsetTop + phone.offsetHeight / 2 - (top + ch / 2);
    gsap.set(holder, { x: 0, y: 0, z: 0, scale: 1 });
    device.setAttribute('data-dimmed', '');
  };

  const land = () => {
    const card = lifted.card;
    if (!card) return;
    gap.replaceWith(card);
    gsap.set(card, { clearProps: 'boxShadow,width,marginLeft' });
    ghost.remove();
    gsap.set(holder, { clearProps: 'transform' });
    lifted.card = null;
    device?.removeAttribute('data-dimmed');
  };

  const popOut = (t: gsap.core.Timeline, card: HTMLElement) => {
    const narrow = () => matchMedia('(max-width: 920px)').matches;
    t.call(() => lift(card))
      .to(holder, {
        z: 40,
        // Out towards the open space beside the phone on wide screens; up and forward on narrow ones.
        x: () => (narrow() ? 0 : -screen.clientWidth * 0.5),
        // Cards that will open (a drop-down) are placed for their opened height.
        y: () => {
          const extra = Number(card.dataset.popExtra ?? 0);
          return narrow() ? -card.offsetHeight * 0.2 - extra * 0.4 : lifted.toCentre - extra * 0.6;
        },
        // As big as reads well, but never taller than the stage.
        scale: () => {
          const room = ((layer?.clientHeight ?? 600) * 0.7) / (card.offsetHeight + Number(card.dataset.popExtra ?? 0));
          return Math.min(narrow() ? 1.04 : 1.18, room);
        },
        duration: 0.7,
        ease: 'power3.out',
      })
      // Turn to face the viewer.
      .to(face, { t: 0, duration: 0.7, ease: 'power3.out', onUpdate: applyFace }, '<')
      .fromTo(card, { boxShadow: () => lifted.shadow }, { boxShadow: lifting.replace('box-shadow: ', ''), duration: 0.7, ease: 'power2.out' }, '<')
      .to(screen, { filter: () => themeVar('--film-dim-on'), duration: 0.6 }, '<');
  };

  const popIn = (t: gsap.core.Timeline, card: HTMLElement) => {
    // Back to exactly where it came from (all transforms to zero), with the dimming cleared before it lands.
    t.to(holder, { x: 0, y: 0, z: 0, scale: 1, duration: 0.6, ease: 'power3.inOut' })
      .to(face, { t: 1, duration: 0.6, ease: 'power3.inOut', onUpdate: applyFace }, '<')
      .to(card, { boxShadow: () => lifted.shadow, duration: 0.6, ease: 'power2.inOut' }, '<')
      .to(screen, { filter: () => themeVar('--film-dim-off'), duration: 0.45, ease: 'power2.out' }, '<')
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
    // The glass cylinders start empty and calm.
    for (const c of cylinders) { c.progress = 0; c.surge = 0; }
    gsap.set(qa('[data-grow]'), { scaleX: 0 });
    gsap.set(qa('[data-row]'), { autoAlpha: 1, x: 0 });
    gsap.set(qa('[data-swatch]'), { scaleY: 0 });
    gsap.set(ring, { strokeDashoffset: 100 });
    gsap.set(part('coach'), { autoAlpha: 1, y: 0, scale: 1 });
    gsap.set(qa('[data-drop-body]'), { height: 0 });
    gsap.set(qa('[data-chev]'), { rotation: 0 });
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
      // Already there (e.g. the end of the screen): no swipe at all.
      if (Math.abs(remaining) < 4) return;
      const steps = Math.max(1, Math.ceil(remaining / (h * 0.62)));
      const each = remaining / steps;
      for (let i = 0; i < steps; i++) {
        const from = scrolled;
        const to = from + each;
        const startY = h * 0.74 - touchSize / 2;
        t.set(touch, { y: startY, scale: 0.85 })
          .to(touch, { autoAlpha: 1, scale: 1, duration: 0.12, ease: 'power1.out' })
          .addLabel('drag')
          .to(touch, { y: startY - each, duration: 0.5, ease: 'power2.inOut' }, 'drag')
          .to(track, { y: -to, duration: 0.5, ease: 'power2.inOut' }, 'drag')
          .to(touch, { autoAlpha: 0, scale: 0.9, duration: 0.12 })
          .to({}, { duration: 0.06 });
        scrolled = to;
        remaining -= each;
      }
    };

    // 1. The camera sweeps the plate, then the shutter.
    t.to(line, { top: '80%', duration: 0.85, ease: 'sine.inOut', yoyo: true, repeat: 1 }, 0.2)
      .to(flash, { opacity: 0.85, duration: 0.08, ease: 'none' })
      .to(flash, { opacity: 0, duration: 0.35 })
      .call(() => phone.classList.remove('is-scan'), [], '<')
      .to(scan, { autoAlpha: 0, scale: 1.06, duration: 0.5, ease: 'power2.inOut' }, '<')
      .to(result, { autoAlpha: 1, duration: 0.4 }, '<0.05');

    // Each card's moment: it lifts out of the phone, its motion plays while it is out, then it lands back.
    const moment = (card: HTMLElement, label: string, play: () => void, hold = 0.8) => {
      popOut(t, card);
      t.addLabel(label, '-=0.25');
      play();
      t.to({}, { duration: hold });
      popIn(t, card);
      t.to({}, { duration: 0.2 });
    };

    // 2. Energy.
    t.to({}, { duration: 0.3 });
    // Energy plays in place (no pop-out): the count and the day bar.
    const energyCard = part('energy');
    t.addLabel('energy');
    countIn(energyCard, 'energy');
    t.to(qa('[data-grow]', energyCard), { scaleX: 1, duration: 1.1, ease: 'power2.out' }, 'energy');

    // 3. Macros: the card lifts out of the phone, the cylinders fill while it is out, then it lands back.
    scrollTo(part('macros'));
    const macroCard = q('[data-pop]');
    moment(macroCard, 'macros', () => {
      // Each cylinder fills to its level, sloshing as it rises and settling as it stops.
      cylinders.filter((c) => macroCard.contains(c.el)).forEach((c, i) => {
        const to = Number(c.el.dataset.fill);
        t.to(c, { progress: to, duration: 1.6, ease: 'power2.inOut' }, `macros+=${i * 0.12}`)
          .fromTo(c, { surge: 1 }, { surge: 0, duration: 2.2, ease: 'power2.out' }, `macros+=${i * 0.12}`);
      });
      countIn(macroCard, 'macros', 1.5);
    }, 0.5);

    // 4. Each food.
    scrollTo(part('foods'));
    // The list is already there (as in the app); each food's colour tag grows in and its calories count up.
    const foodsCard = q('.rs__foods');
    t.addLabel('foods');
    t.to(qa('[data-swatch]', foodsCard), { scaleY: 1, duration: 0.45, ease: 'power3.out', stagger: 0.12 }, 'foods');
    countIn(foodsCard, 'foods', 0.9);
    t.to({}, { duration: 0.5 });

    // 5. Vitamins and minerals.
    scrollTo(part('micros'));
    // A drop-down, as in the app: it arrives closed, is tapped open, its rows fill, then it closes again.
    const microsCard = q('[data-drop]');
    const dropHead = q('[data-drop-head]');
    const dropBody = q('[data-drop-body]');
    const chev = q('[data-chev]');
    microsCard.dataset.popExtra = String(dropBody.scrollHeight);
    moment(microsCard, 'micros', () => {
      t.to(dropHead, { scale: 0.97, duration: 0.12, ease: 'power2.in' }, 'micros')
        .to(dropHead, { scale: 1, duration: 0.3, ease: 'back.out(3)' }, 'micros+=0.12')
        .to(chev, { rotation: 180, duration: 0.45, ease: 'power2.inOut' }, 'micros+=0.1')
        .to(dropBody, { height: () => dropBody.scrollHeight, duration: 0.6, ease: 'power3.inOut' }, 'micros+=0.12')
        .addLabel('microRows', 'micros+=0.7')
        .to(qa('[data-grow]', microsCard), { scaleX: 1, duration: 0.9, ease: 'power2.out', stagger: 0.1 }, 'microRows');
      countIn(microsCard, 'microRows', 1);
      t.to({}, { duration: 1 })
        .to(dropHead, { scale: 0.97, duration: 0.12, ease: 'power2.in' })
        .to(dropHead, { scale: 1, duration: 0.3, ease: 'back.out(3)' })
        .to(chev, { rotation: 0, duration: 0.45, ease: 'power2.inOut' }, '<')
        .to(dropBody, { height: 0, duration: 0.5, ease: 'power3.inOut' }, '<');
    }, 0.4);

    // 6. Fullness and the coach.
    scrollTo(part('fullness'));
    const fullCard = part('fullness');
    t.addLabel('fullness');
    t.to(ring, { strokeDashoffset: 100 - Number(ring.dataset.ring), duration: 1.1, ease: 'power2.out' }, 'fullness');
    countIn(fullCard, 'fullness', 1.1);
    t.to({}, { duration: 0.2 });
    // The coach's advice gets its own moment.
    moment(part('coach'), 'coach', () => {
      t.fromTo(qa('p', part('coach')), { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power2.out' }, 'coach');
    }, 1);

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
    t.to({}, { duration: 1.1 })
      .call(() => phone.classList.add('is-scan'))
      .to(scan, { autoAlpha: 1, scale: 1, duration: 0.5, ease: 'power2.inOut' })
      .to({}, { duration: 0.3 });

    // For testing: how long one run lasts.
    phone.dataset.filmLength = t.duration().toFixed(2);
    if (visible) t.play();
  };

  const restart = () => build();

  // Rebuild when the phone changes size (distances change): only when the width changes, since phones report a
  // resize whenever their address bar grows or shrinks while scrolling.
  let resizeTimer = 0;
  let width = window.innerWidth;
  window.addEventListener('resize', () => {
    if (window.innerWidth === width) return;
    width = window.innerWidth;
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
