/** The page's shared behaviour: the theme switch and the header's backing once you scroll. */
export function initChrome() {
  const root = document.documentElement;
  const colour = document.querySelector<HTMLMetaElement>('[data-theme-color]');
  const button = document.querySelector<HTMLButtonElement>('[data-theme-switch]');

  const sync = () => {
    const dark = root.dataset.theme === 'dark';
    colour?.setAttribute('content', dark ? '#131514' : '#e2ede5');
    button?.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
  };
  sync();

  button?.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try {
      localStorage.setItem('theme', next);
    } catch {}
    sync();
  });

  // Follow the system while the visitor has not chosen.
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem('theme');
    } catch {}
    if (saved) return;
    root.dataset.theme = e.matches ? 'dark' : 'light';
    sync();
  });

  const header = document.querySelector('[data-header]');
  const solid = () => header?.classList.toggle('is-solid', window.scrollY > 8);
  window.addEventListener('scroll', solid, { passive: true });
  solid();
}
