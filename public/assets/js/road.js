// Turns scroll position into a trip: which city, how far along the route, and where the camera is.
import { onFrame, requestFrame, clamp, isCalm } from './frame.js';
import { project, arc, miles, flight } from './geo.js';
import { toChart, draw } from './chart.js';

const SMALL = 820;
const MAX_DPR = 2;
// The camera rests on a city while its card is being read and travels in the middle of the gap.
const TRAVEL_FROM = 0.24;
const TRAVEL_TO = 0.8;
const OPENING = { wide: { at: [-48, 36], across: 2.05 }, small: { at: [-74, 45], across: 0.82 } };

const RIVER_NAMES = [
  { name: 'Salt Creek', at: project([-87.884, 41.8505]), align: 'center' },
];

const ease = t => t * t * t * (t * (t * 6 - 15) + 10);

function readStops(section) {
  return [...section.querySelectorAll('[data-stop]')].map(element => ({
    element, card: element.firstElementChild, name: element.dataset.city,
    at: [Number(element.dataset.lon), Number(element.dataset.lat)], zoom: Number(element.dataset.zoom),
  }));
}

/** 0 is the opening view, 1 the first city, 2 the second. Fractions are somewhere on the way. */
function tripPosition(section, stops, view, isSmall) {
  const eye = view.height * (isSmall ? 0.66 : 0.5);
  const marks = [section.getBoundingClientRect().top + view.height * 0.5, ...stops.map(({ card }) => {
    const box = card.getBoundingClientRect();
    return box.top + box.height / 2;
  })].map(mark => mark - eye);
  const next = marks.findIndex(mark => mark > 0);
  if (next === 0) return 0;
  if (next === -1) return stops.length;
  const through = -marks[next - 1] / (marks[next] - marks[next - 1]);
  const moved = clamp((through - TRAVEL_FROM) / (TRAVEL_TO - TRAVEL_FROM));
  return next - 1 + (isCalm ? Math.round(moved) : ease(moved));
}

function planTrip(stops, isSmall) {
  const opening = OPENING[isSmall ? 'small' : 'wide'];
  // Small screens see less at the same zoom, so they get a slightly wider view of each city.
  const across = zoom => (isSmall ? 0.62 : 1) / zoom;
  const views = [[...project(opening.at), opening.across], ...stops.map(stop => [...project(stop.at), across(stop.zoom)])];
  return views.slice(1).map((view, i) => flight(views[i], view));
}

export async function road() {
  const section = document.querySelector('[data-road]');
  const canvas = section?.querySelector('[data-map]');
  const ctx = canvas?.getContext('2d', { alpha: false });
  if (!ctx) return;
  const stops = readStops(section);
  const legs = stops.slice(1).map((stop, i) => ({ points: arc(stops[i].at, stop.at), miles: miles(stops[i].at, stop.at) }));
  const list = section.querySelector('.cities');
  const links = [...list.querySelectorAll('a')];

  const response = await fetch('/assets/map.json');
  if (!response.ok) throw new Error(`Map data answered ${response.status}`);
  const chart = toChart(await response.json());
  await document.fonts?.ready;

  let size = { width: 0, height: 0 };
  let trips = [];
  let drawn = '';

  const resize = isSmall => {
    const box = canvas.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, MAX_DPR);
    if (box.width === size.width && box.height === size.height && dpr === size.dpr) return;
    size = { width: box.width, height: box.height, dpr };
    canvas.width = Math.round(box.width * dpr);
    canvas.height = Math.round(box.height * dpr);
    trips = planTrip(stops, isSmall);
    drawn = '';
  };

  const paint = (position, isSmall) => {
    const trip = Math.min(Math.floor(position), stops.length - 1);
    const along = position - trip;
    const route = clamp(position - 1, 0, legs.length);
    const done = Math.floor(route);
    const part = route - done;
    const travelled = legs.slice(0, done).map(leg => leg.points);
    const last = legs[done];
    const reach = part * ((last?.points.length ?? 1) - 1);
    const cut = last ? last.points.slice(0, Math.floor(reach) + 1) : [];
    const ahead = last?.points[Math.floor(reach) + 1];
    const from = cut.at(-1);
    const head = from && ahead ? from.map((value, k) => value + (ahead[k] - value) * (reach % 1)) : from;
    const total = legs.slice(0, done).reduce((sum, leg) => sum + leg.miles, 0) + part * (last?.miles ?? 0);
    // Home and Chicago are 12 miles apart, so only one of the two is named at a time.
    const isNearHome = position > 0.5 && position < 1.6;
    const cities = stops.map((stop, i) => ({ name: i === (isNearHome ? stops.length - 1 : 0) ? '' : stop.name, at: project(stop.at), isPassed: route >= i - 0.02 && position >= 1 }));
    const view = trips[trip](along);
    draw(ctx, chart, {
      size, dpr: size.dpr, view, anchor: isSmall ? [0.5, 0.3] : [0.66 - 0.16 * clamp(1 - position), 0.5],
      legs: part > 0 ? [...travelled, [...cut, head]] : travelled, cities,
      riverNames: RIVER_NAMES,
      star: { at: head ?? project(stops.at(position < 1 ? 0 : -1).at), size: 1.25 + Math.sin(part * Math.PI) * 0.5, turn: (total / 900) * Math.PI },
    });
    canvas.parentElement.style.setProperty('--open', clamp(1 - position * 2.5).toFixed(3));
    list.classList.toggle('is-on', position > 0.5);
    const here = Math.round(position) - 1;
    links.forEach((link, i) => link.classList.toggle('is-here', i === here));
  };

  onFrame(view => {
    const { top, bottom } = section.getBoundingClientRect();
    if (bottom < -view.height * 0.2 || top > view.height * 1.2) return;
    const isSmall = view.width <= SMALL;
    resize(isSmall);
    const position = tripPosition(section, stops, view, isSmall);
    const key = position.toFixed(4);
    if (key === drawn) return;
    drawn = key;
    paint(position, isSmall);
  });
  requestFrame();
}
