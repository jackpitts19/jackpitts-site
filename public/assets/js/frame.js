// One scroll listener and one animation frame for the whole page.
const listeners = new Set();
let isQueued = false;

function run() {
  isQueued = false;
  const view = { y: window.scrollY, height: window.innerHeight, width: window.innerWidth };
  listeners.forEach(listener => {
    try {
      listener(view);
    } catch (error) {
      listeners.delete(listener); // one broken effect shouldn't take the others with it
      console.error(error);
    }
  });
}

export function requestFrame() {
  if (isQueued) return;
  isQueued = true;
  requestAnimationFrame(run);
}

/** Calls `listener({ y, height, width })` now, and after every scroll or resize. */
export function onFrame(listener) {
  listeners.add(listener);
  requestFrame();
}

addEventListener('scroll', requestFrame, { passive: true });
addEventListener('resize', requestFrame);
addEventListener('load', requestFrame);

export const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
export const isCalm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const hasMouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
