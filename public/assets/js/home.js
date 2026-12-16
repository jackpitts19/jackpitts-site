// Homepage choreography. Each piece is tied to something on the page: the flag, the trip, the sale.
import { onFrame, clamp, isCalm, hasMouse } from './frame.js';
import { road } from './road.js';
import { player } from './player.js';

// Links shared from the previous version of the site (#/firm) still land in the right place.
const OLD_LINKS = { '#/road': 'road', '#/firm': 'salt-creek', '#/show': 'podcasts', '#/writing': 'writing', '#/contact': 'contact' };
const moved = OLD_LINKS[location.hash];
if (moved) {
  history.replaceState(null, '', `#${moved}`);
  document.getElementById(moved)?.scrollIntoView({ behavior: 'instant' });
}

/** As you leave the hero, the name parts around Jack and the lower stripe rises into open water. */
function flag() {
  const hero = document.querySelector('[data-hero]');
  onFrame(({ y, width }) => {
    const through = y / hero.offsetHeight;
    if (through > 1.1) return;
    hero.style.setProperty('--spread', `${(through * width * 0.16).toFixed(1)}px`);
    hero.style.setProperty('--sink', `${(through * 22).toFixed(2)}%`);
    hero.style.setProperty('--flood', clamp((through - 0.04) / 0.5).toFixed(3));
  });
}

/** The big numeral turns over as each step of a sale reaches the middle of the screen. */
function sale() {
  const section = document.querySelector('[data-firm]');
  const steps = [...section.querySelectorAll('[data-step]')];
  const panel = section.querySelector('.firm-panel');
  const reel = section.querySelector('[data-reel]');
  onFrame(({ height }) => {
    const { top, bottom } = panel.getBoundingClientRect();
    if (top > height || bottom < 0) return;
    const passed = steps.findLastIndex(step => step.getBoundingClientRect().top < height * 0.56);
    const current = Math.max(0, passed);
    steps.forEach((step, i) => step.classList.toggle('is-on', i === current));
    reel.style.setProperty('--step', current);
  });
}

function tilt() {
  const DEGREES = 14;
  document.querySelectorAll('[data-tilt]').forEach(cover => {
    cover.addEventListener('pointermove', event => {
      const box = cover.getBoundingClientRect();
      cover.style.setProperty('--rx', (((event.clientX - box.left) / box.width - 0.5) * DEGREES).toFixed(2));
      cover.style.setProperty('--ry', ((0.5 - (event.clientY - box.top) / box.height) * DEGREES).toFixed(2));
    });
    cover.addEventListener('pointerleave', () => { cover.style.setProperty('--rx', 0); cover.style.setProperty('--ry', 0); });
  });
}

function copyEmail() {
  const RESET_MS = 2200;
  const button = document.querySelector('[data-copy]');
  const label = button.querySelector('[data-copy-label]');
  const status = document.querySelector('[data-copy-status]');
  button.addEventListener('click', async () => {
    const isCopied = await Promise.resolve().then(() => navigator.clipboard.writeText(button.dataset.copy)).then(() => true, () => false);
    label.textContent = isCopied ? 'Copied' : 'Select it';
    status.textContent = isCopied ? 'Email address copied' : 'Copying is blocked in this browser. Select the address instead.';
    button.classList.toggle('is-done', isCopied);
    setTimeout(() => { label.textContent = 'Copy'; status.textContent = ''; button.classList.remove('is-done'); }, RESET_MS);
  });
}

if (!isCalm) flag();
sale();
if (hasMouse && !isCalm) tilt();
copyEmail();
player();
road().catch(error => console.error(`The map could not be drawn: ${error.message}`));
