/**
 * The pricing section (Pricing.astro): the Monthly / Yearly switch, and choosing a plan to read in full.
 * The plan list is a radio group: arrow keys move the choice, as they do in any radio group.
 */
export function initPricing() {
  const section = document.querySelector<HTMLElement>('[data-pricing]');
  if (!section) return;

  // Billing: the section shows one set of prices; the thumb slides under the chosen option.
  const opts = [...section.querySelectorAll<HTMLButtonElement>('[data-billing-pick]')];
  const thumb = section.querySelector<HTMLElement>('.billing__thumb')!;
  const place = () => {
    const on = opts.find((o) => o.getAttribute('aria-pressed') === 'true')!;
    thumb.style.setProperty('--x', `${on.offsetLeft}px`);
    thumb.style.setProperty('--w', `${on.offsetWidth}px`);
  };
  opts.forEach((o) =>
    o.addEventListener('click', () => {
      section.dataset.billing = o.dataset.billingPick;
      opts.forEach((p) => p.setAttribute('aria-pressed', String(p === o)));
      place();
    }),
  );
  place();
  new ResizeObserver(place).observe(thumb.parentElement!);

  // The yearly plan's terms name the day the free week ends, in the visitor's own date format.
  const end = new Date(Date.now() + 7 * 864e5).toLocaleDateString(undefined, { day: 'numeric', month: 'long' });
  section.querySelectorAll('[data-trial-end]').forEach((el) => (el.textContent = end));

  // Plans: one chosen at a time; its panel shows.
  const rows = [...section.querySelectorAll<HTMLButtonElement>('[data-plan-pick]')];
  const panels = [...section.querySelectorAll<HTMLElement>('[data-plan-panel]')];
  const choose = (row: HTMLButtonElement, focus = false) => {
    rows.forEach((r) => {
      r.setAttribute('aria-checked', String(r === row));
      r.tabIndex = r === row ? 0 : -1;
    });
    panels.forEach((p) => {
      const off = p.dataset.planPanel !== row.dataset.planPick;
      p.toggleAttribute('aria-hidden', off);
      if (off) p.setAttribute('aria-hidden', 'true');
      p.inert = off;
    });
    if (focus) row.focus();
  };
  rows.forEach((r, i) => {
    r.tabIndex = r.getAttribute('aria-checked') === 'true' ? 0 : -1;
    r.addEventListener('click', () => choose(r));
    r.addEventListener('keydown', (e) => {
      const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      choose(rows[(i + step + rows.length) % rows.length], true);
    });
  });
}
