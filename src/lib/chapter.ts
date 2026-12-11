/**
 * What every chapter (Chapter.astro) does the same way, so they all look and move alike.
 * Scroll chapters, `chapter(section)`:
 * - the opening: the title alone, large and centred in the view, settles into its place above the story while the
 *   stage and the first beat come in;
 * - the words, read like a teleprompter: one beat at a time, the whole beat softly out of focus, the sentence the
 *   film is showing brought sharp (sentences already read sit a little fainter than the ones still to come);
 * - one timeline, scrubbed across the section.
 * Each chapter adds its own film to `tl`, starting at `intro`, then calls `tell()` and `play()`.
 * Loop chapters, `loopChapter(section, build)`: the film plays by itself while the section is on screen, and
 * starts again when it ends (built fresh each run, from the current layout). `build(tl)` adds one run of the film
 * and calls `words(tl, times)` to bring each sentence sharp in time with it.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/** How long the opening takes, in timeline seconds. */
const INTRO = 1.1;

export function chapter(section: HTMLElement) {
  const q = (s: string) => section.querySelector<HTMLElement>(s)!;
  const tl = gsap.timeline({ defaults: { ease: 'power2.out' } });

  // ---- The opening.
  const pin = q('.chapter__pin');
  const title = q('[data-ch-title]');
  const titleBox = q('.ch-titlebox');
  const stage = q('[data-stage]');
  const note = section.querySelector<HTMLElement>('[data-ch-note]');
  // How far down the title must sit (at its opening size) to be centred in the view below the header.
  const lift = () => {
    const prev = title.style.getPropertyValue('--intro');
    title.style.setProperty('--intro', '1');
    const h = title.offsetHeight;
    title.style.setProperty('--intro', prev);
    const p = pin.getBoundingClientRect();
    const top = parseFloat(getComputedStyle(pin).paddingTop);
    const bottom = titleBox.getBoundingClientRect().bottom - p.top;
    return (top + p.height) / 2 - (bottom - h / 2);
  };
  tl.fromTo(title, { '--intro': 1, y: lift }, { '--intro': 0, y: 0, duration: INTRO - 0.1, ease: 'power2.inOut' }, 0)
    .fromTo(stage, { opacity: 0, y: 80 }, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' }, INTRO - 0.55);
  if (note) tl.fromTo(note, { opacity: 0 }, { opacity: 1, duration: 0.4 }, INTRO - 0.3);

  // ---- The words.
  /**
   * When each sentence comes sharp: one list per beat, one time per sentence. A beat starts with its first
   * sentence's time (the first beat at `intro`, rising in as the title settles).
   */
  const tell = (times: number[][]) => words(section, tl, times, INTRO - 0.45);

  /** Hands the finished timeline to the scroll. */
  const play = () =>
    ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 1,
      animation: tl,
      invalidateOnRefresh: true,
    });

  return { tl, intro: INTRO, stage, tell, play };
}

const sharp = { opacity: 1, filter: 'blur(0px)' };
const ahead = { opacity: 0.3, filter: 'blur(2.5px)' };
const behind = { opacity: 0.2, filter: 'blur(1.5px)' };
const away = { opacity: 0, filter: 'blur(14px)' };

/**
 * The words, read like a teleprompter: one beat at a time, the whole beat softly out of focus, the sentence the
 * film is showing brought sharp (sentences already read sit a little fainter than the ones still to come).
 * `times`: one list per beat, one time per sentence. The first beat rises in at `firstIn`; with `firstIn` null
 * it is simply there from the start.
 */
export function words(section: HTMLElement, tl: ReturnType<typeof gsap.timeline>, times: number[][], firstIn: number | null) {
  const q = (s: string) => section.querySelector<HTMLElement>(s)!;
  const beat = (i: number) => q(`[data-story-beat="${i}"]`);
  const phrase = (i: number, j: number) => q(`[data-phrase="${i}-${j}"]`);
  section.querySelectorAll<HTMLElement>('[data-story-beat]').forEach((b, i) =>
    gsap.set(b, i === 0 && firstIn === null ? { ...sharp, y: 0 } : { ...away, y: 40 }),
  );
  section.querySelectorAll<HTMLElement>('[data-phrase]').forEach((p) => gsap.set(p, p.dataset.phrase === '0-0' ? sharp : ahead));

  times.forEach((beatTimes, i) => {
    const start = beatTimes[0];
    // Each next beat rises out of a soft blur as the last one lifts away.
    if (i === 0) {
      if (firstIn !== null) tl.to(beat(0), { opacity: 1, filter: 'blur(0px)', y: 0, duration: 0.5, ease: 'power3.out' }, firstIn);
    } else {
      tl.to(beat(i - 1), { ...away, y: -40, duration: 0.35, ease: 'power2.in' }, start - 0.35)
        .to(beat(i), { opacity: 1, filter: 'blur(0px)', y: 0, duration: 0.5, ease: 'power3.out' }, start)
        .to(phrase(i, 0), { ...sharp, duration: 0.3 }, start + 0.1);
    }
    beatTimes.forEach((t0, j) => {
      if (j === 0) return;
      tl.to(phrase(i, j - 1), { ...behind, duration: 0.3 }, t0 - 0.05).to(phrase(i, j), { ...sharp, duration: 0.3 }, t0);
    });
  });
}

/**
 * A loop chapter's player: builds one run of the film (`build`), plays it while the section is on screen, pauses
 * it off screen, and builds it again for each new run and whenever the layout changes size.
 */
export function loopChapter(section: HTMLElement, build: (tl: ReturnType<typeof gsap.timeline>) => void) {
  let tl: ReturnType<typeof gsap.timeline> | null = null;
  let visible = false;
  const run = () => {
    tl?.kill();
    const t = gsap.timeline({ paused: true, defaults: { ease: 'power2.out' }, onComplete: () => run() });
    tl = t;
    build(t);
    // For testing: how long one run lasts (as the hero film does), and the run itself, so a check can stop it at an
    // exact moment.
    section.dataset.filmLength = t.duration().toFixed(2);
    (section as HTMLElement & { film?: typeof t }).film = t;
    if (visible) t.play();
  };
  // Rebuilt when the width changes. (Phones report a resize whenever their address bar grows or shrinks while
  // scrolling; the film's layout does not change with that, so it carries on.)
  let resizeTimer = 0;
  let width = window.innerWidth;
  window.addEventListener('resize', () => {
    if (window.innerWidth === width) return;
    width = window.innerWidth;
    clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(run, 200);
  }, { passive: true });
  // On screen: tracked by the same scroll tracker as the scroll chapters (kept in step with the smooth scrolling),
  // from when a quarter of the section is in view until less than a quarter is.
  run();
  ScrollTrigger.create({
    trigger: section,
    start: 'top 75%',
    end: 'bottom 25%',
    // Each time it comes into view it starts from the beginning, so the words and the film always open together.
    onToggle: (self) => {
      visible = self.isActive;
      if (visible) tl?.restart();
      else tl?.pause();
    },
  });
}
