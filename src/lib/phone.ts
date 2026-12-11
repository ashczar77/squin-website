/**
 * The fingertip on a film's phone: shared by every chapter, so a tap looks the same everywhere.
 * `phoneTaps(tl, phone, touch)` returns `tap(el, at, scrolled?)`: at timeline time `at`, the fingertip appears over
 * `el`, presses it (it gives a little), and lifts away. Positions are measured inside the phone's own (untilted)
 * screen, from the page's layout; when `el` sits in a part of the screen the film has scrolled, `scrolled` gives
 * that part's offset at the moment of the tap (the film's own scroll, which the layout does not include).
 */
import { gsap } from 'gsap';

export function phoneTaps(tl: ReturnType<typeof gsap.timeline>, phone: HTMLElement, touch: HTMLElement) {
  const screen = phone.querySelector<HTMLElement>('.device__screen')!;
  // Where something sits inside the phone's screen, in the screen's own pixels.
  const onScreen = (el: HTMLElement) => {
    let x = el.offsetWidth / 2;
    let y = el.offsetHeight / 2;
    for (let n: HTMLElement | null = el; n && n !== screen; n = n.offsetParent as HTMLElement | null) {
      x += n.offsetLeft;
      y += n.offsetTop;
    }
    return { x, y };
  };
  return (el: () => HTMLElement, t0: number, scrolled: () => number = () => 0) => {
    tl.set(touch, { x: () => onScreen(el()).x, y: () => onScreen(el()).y + scrolled(), scale: 0.85 }, t0)
      .to(touch, { opacity: 1, scale: 1, duration: 0.12 }, t0)
      .to(el(), { scale: 0.96, duration: 0.08, ease: 'power2.in' }, t0 + 0.14)
      .to(el(), { scale: 1, duration: 0.2, ease: 'back.out(3)' }, t0 + 0.22)
      .to(touch, { opacity: 0, scale: 0.9, duration: 0.14 }, t0 + 0.32);
  };
}
