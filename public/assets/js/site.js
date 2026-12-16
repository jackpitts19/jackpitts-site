// Behaviour shared by every page: navigation, headline reveals, covers, magnetic buttons.
import { onFrame, isCalm, hasMouse } from './frame.js';

document.documentElement.classList.add('js');

const NAV_LINE = 40;
const AWAY_AFTER = 8;

function navigation() {
  const nav = document.querySelector('[data-nav]');
  if (!nav) return;
  const toned = [...document.querySelectorAll('[data-tone], [data-road]')];
  const sections = [...nav.querySelectorAll('a[href^="/#"]')]
    .map(link => ({ link, section: document.getElementById(link.hash.slice(1)) })).filter(item => item.section);
  const isUnder = (element, line) => {
    const { top, bottom } = element.getBoundingClientRect();
    return top <= line && bottom > line;
  };
  let last = window.scrollY;
  onFrame(({ y, height }) => {
    const under = toned.find(element => isUnder(element, NAV_LINE));
    nav.dataset.tone = under ? under.dataset.tone ?? 'sky' : '';
    nav.toggleAttribute('data-at-top', y < height * 0.6);
    nav.classList.toggle('is-solid', y > height * 0.6);
    if (Math.abs(y - last) > AWAY_AFTER || y < height * 0.3) {
      nav.classList.toggle('is-away', y > last && y > height * 0.3);
      last = y;
    }
    sections.forEach(({ link, section }) => link.classList.toggle('is-here', isUnder(section, height / 2)));
  });
  const menu = document.getElementById('menu');
  menu?.addEventListener('click', event => { if (event.target.closest('a')) menu.hidePopover(); });
}

function splitWords(heading) {
  const words = heading.textContent.trim().split(/\s+/);
  const visible = words.map((word, i) => {
    const outer = document.createElement('span');
    const inner = document.createElement('span');
    outer.className = 'w';
    inner.style.setProperty('--i', i);
    inner.textContent = word;
    outer.append(inner);
    return outer;
  });
  heading.replaceChildren(...visible.flatMap((node, i) => (i ? [' ', node] : [node])));
  heading.classList.add('is-split');
}

function reveals() {
  const headings = [...document.querySelectorAll('[data-words]')];
  headings.forEach(splitWords);
  const observer = new IntersectionObserver(entries => entries.filter(entry => entry.isIntersecting).forEach(({ target }) => {
    target.classList.add('is-in');
    observer.unobserve(target);
  }), { rootMargin: '0px 0px -18% 0px' });
  [...headings, ...document.querySelectorAll('[data-unveil]')].forEach(element => observer.observe(element));
}

function magnets() {
  const PULL = 0.22;
  document.querySelectorAll('[data-magnet]').forEach(element => {
    element.addEventListener('pointermove', event => {
      const box = element.getBoundingClientRect();
      const x = (event.clientX - box.left - box.width / 2) * PULL;
      const y = (event.clientY - box.top - box.height / 2) * PULL;
      element.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
    });
    element.addEventListener('pointerleave', () => { element.style.translate = ''; });
  });
}

/** In the essay list, the photo follows the cursor and leans into its movement. */
function followCursor() {
  const EASE = 0.14;
  const GAP = 28;
  document.querySelectorAll('[data-rows]').forEach(list => {
    let target = null;
    let at = null;
    let frame = 0;
    const step = () => {
      at = { x: at.x + (target.x - at.x) * EASE, y: at.y + (target.y - at.y) * EASE };
      const distance = target.x - at.x;
      list.style.setProperty('--x', `${at.x.toFixed(1)}px`);
      list.style.setProperty('--y', `${at.y.toFixed(1)}px`);
      list.style.setProperty('--lean', `${Math.max(-7, Math.min(7, distance * 0.05)).toFixed(2)}deg`);
      const isSettled = Math.abs(distance) < 0.3 && Math.abs(target.y - at.y) < 0.3;
      frame = isSettled ? 0 : requestAnimationFrame(step);
    };
    list.addEventListener('pointermove', event => {
      const width = list.querySelector('.row-cover')?.offsetWidth ?? 0;
      const x = Math.min(event.clientX + GAP, window.innerWidth - width - GAP);
      target = { x, y: event.clientY - width * 0.45 };
      at ??= target;
      if (!frame) frame = requestAnimationFrame(step);
    });
    list.addEventListener('pointerleave', () => { at = null; cancelAnimationFrame(frame); frame = 0; });
  });
}

navigation();
reveals();
if (hasMouse && !isCalm) magnets();
if (hasMouse) followCursor();
