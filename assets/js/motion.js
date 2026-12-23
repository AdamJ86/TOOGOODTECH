/* TooGoodTech: page behaviour. Nav, the opening reel and the end card.
   Everything here is an enhancement: pages read fully without it. */

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ── nav: solid once you scroll, full-screen menu on small screens ── */
export function initNav(root = document) {
  const nav = root.querySelector('[data-nav]');
  if (!nav || nav.dataset.ready) return;
  nav.dataset.ready = 'true';
  const toggle = nav.querySelector('[data-nav-toggle]');
  const setOpen = (open) => {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'Close' : 'Menu';
    document.body.style.overflow = open ? 'hidden' : '';
  };
  toggle.addEventListener('click', () => setOpen(!nav.classList.contains('is-open')));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { setOpen(false); toggle.focus(); }
  });
  window.matchMedia('(max-width: 900px)').addEventListener('change', () => setOpen(false));
  const paint = () => nav.classList.toggle('is-solid', window.scrollY > 40);
  window.addEventListener('scroll', paint, { passive: true });
  paint();
}

/* ── opening reel ────────────────────────────────────────────
   `shots` lists what is on screen and until when, so the caption can name
   the product and link to its review. */
export function initReel(root, shots) {
  const video = root.querySelector('[data-reel]');
  const button = root.querySelector('[data-reel-toggle]');
  const link = root.querySelector('[data-shot]');
  if (!video) return;
  const name = (i) => {
    if (!link || link.dataset.i === String(i)) return;
    link.dataset.i = String(i);
    link.textContent = shots[i].label;
    link.href = 'https://www.youtube.com/watch?v=' + shots[i].id;
  };
  name(0);
  if (reduced() || navigator.connection?.saveData) { if (button) button.hidden = true; return; }

  video.muted = true;
  video.src = window.innerWidth > 900 ? 'assets/video/reel.mp4' : 'assets/video/reel-small.mp4';
  let wanted = true;
  let visible = true;
  const sync = () => { wanted && visible && !document.hidden ? video.play().catch(() => {}) : video.pause(); };
  const caption = () => {
    const i = shots.findIndex((s) => video.currentTime < s.until);
    name(i < 0 ? shots.length - 1 : i);
  };
  if ('requestVideoFrameCallback' in video) {
    const tick = () => { caption(); video.requestVideoFrameCallback(tick); };
    video.requestVideoFrameCallback(tick);
  } else video.addEventListener('timeupdate', caption);
  button?.addEventListener('click', () => {
    wanted = !wanted;
    button.toggleAttribute('data-paused', !wanted);
    button.setAttribute('aria-label', wanted ? 'Pause the reel' : 'Play the reel');
    sync();
  });
  document.addEventListener('visibilitychange', sync);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }, { threshold: 0.1 }).observe(video);
  sync();
}

/* ── end card: the logo sting plays once when you reach it ── */
export function initEndcard(root) {
  const video = root.querySelector('[data-endcard]');
  if (!video || reduced()) return;
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    video.muted = true;
    video.src = 'assets/video/endcard.mp4';
    video.play().catch(() => {});
  }, { threshold: 0.35 });
  io.observe(video);
}
