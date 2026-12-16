// The star that travels along the top of the page as an essay is read.
import { onFrame, clamp } from './frame.js';

const essay = document.querySelector('[data-essay]');
const progress = document.querySelector('[data-progress]');

if (essay && progress) {
  onFrame(({ height }) => {
    const { top, height: length } = essay.getBoundingClientRect();
    progress.style.setProperty('--read', clamp((height * 0.5 - top) / length).toFixed(4));
  });
}
