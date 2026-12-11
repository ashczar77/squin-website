/**
 * What every scroll chapter (Chapter.astro) does the same way, so they all look and move alike:
 * - the opening: the title alone, large and centred in the view, settles into its place above the story while the
 *   stage and the first beat come in;
 * - the words, read like a teleprompter: one beat at a time, the whole beat softly out of focus, the sentence the
 *   film is showing brought sharp (sentences already read sit a little fainter than the ones still to come);
 * - one timeline, scrubbed across the section.
 * Each chapter adds its own film to `tl`, starting at `intro`, then calls `tell()` and `play()`.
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
  const beat = (i: number) => q(`[data-story-beat="${i}"]`);
  const phrase = (i: number, j: number) => q(`[data-phrase="${i}-${j}"]`);
  const sharp = { opacity: 1, filter: 'blur(0px)' };
  const ahead = { opacity: 0.3, filter: 'blur(2.5px)' };
  const behind = { opacity: 0.2, filter: 'blur(1.5px)' };
  const away = { opacity: 0, filter: 'blur(14px)' };

  /**
   * When each sentence comes sharp: one list per beat, one time per sentence. A beat starts with its first
   * sentence's time (the first beat at `intro`). `end` is when the last beat is done.
   */
  const tell = (times: number[][]) => {
    section.querySelectorAll<HTMLElement>('[data-story-beat]').forEach((b) => gsap.set(b, { ...away, y: 40 }));
    section.querySelectorAll<HTMLElement>('[data-phrase]').forEach((p) => gsap.set(p, p.dataset.phrase === '0-0' ? sharp : ahead));

    times.forEach((beatTimes, i) => {
      const start = beatTimes[0];
      // The first beat rises in as the title settles; each next one rises out of a soft blur as the last lifts away.
      if (i === 0) {
        tl.to(beat(0), { opacity: 1, filter: 'blur(0px)', y: 0, duration: 0.5, ease: 'power3.out' }, INTRO - 0.45);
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
  };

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
