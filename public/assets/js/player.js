// Plays podcast episodes on the page. Nothing is requested from the podcast host until someone presses play.
const SEEK_STEPS = 1000;

const clock = seconds => {
  const whole = Math.max(0, Math.floor(seconds || 0));
  const [h, m, s] = [Math.floor(whole / 3600), Math.floor((whole % 3600) / 60), whole % 60];
  const pad = n => String(n).padStart(2, '0');
  return h ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
};

export function player() {
  const bar = document.querySelector('[data-player]');
  const buttons = [...document.querySelectorAll('[data-play]')];
  if (!bar || !buttons.length) return;
  const part = name => bar.querySelector(`[data-player-${name}]`);
  const [toggle, title, show, seek, time, close] = ['toggle', 'title', 'show', 'seek', 'time', 'close'].map(part);
  const audio = new Audio();
  audio.preload = 'none';
  let active = null;
  let isSeeking = false;

  const length = () => (Number.isFinite(audio.duration) ? audio.duration : Number(active?.dataset.seconds) || 0);
  const sync = () => {
    const isPlaying = !audio.paused;
    buttons.forEach(button => {
      const isThis = isPlaying && button === active;
      button.classList.toggle('is-playing', isThis);
      button.setAttribute('aria-label', `${isThis ? 'Pause' : 'Play'} ${button.dataset.title}`);
    });
    bar.classList.toggle('is-playing', isPlaying);
    toggle.setAttribute('aria-label', isPlaying ? 'Pause' : 'Play');
  };
  const play = () => audio.play().catch(error => {
    if (error.name === 'AbortError') return;
    time.textContent = 'Couldn’t play. Try Spotify or Apple Podcasts.';
    sync();
  });
  const start = button => {
    active = button;
    audio.src = button.dataset.src;
    title.textContent = button.dataset.title;
    show.textContent = button.dataset.show;
    time.textContent = `0:00 / ${clock(length())}`;
    seek.value = 0;
    bar.hidden = false;
    play();
    if ('mediaSession' in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({ title: button.dataset.title, artist: 'Jack Pitts', album: button.dataset.show });
    }
  };
  const flip = () => (audio.paused ? play() : audio.pause());

  buttons.forEach(button => button.addEventListener('click', () => (button === active ? flip() : start(button))));
  toggle.addEventListener('click', flip);
  close.addEventListener('click', () => {
    audio.pause();
    bar.hidden = true;
    active?.focus();
    active = null;
    sync();
  });
  seek.addEventListener('input', () => {
    isSeeking = true;
    time.textContent = `${clock((seek.value / SEEK_STEPS) * length())} / ${clock(length())}`;
  });
  seek.addEventListener('change', () => {
    audio.currentTime = (seek.value / SEEK_STEPS) * length();
    isSeeking = false;
  });
  audio.addEventListener('timeupdate', () => {
    if (isSeeking) return;
    seek.value = length() ? (audio.currentTime / length()) * SEEK_STEPS : 0;
    seek.setAttribute('aria-valuetext', `${clock(audio.currentTime)} of ${clock(length())}`);
    time.textContent = `${clock(audio.currentTime)} / ${clock(length())}`;
  });
  ['play', 'pause', 'ended'].forEach(event => audio.addEventListener(event, sync));
}
