// The homepage: one continuous story from the Chicago flag to a way to get in touch.
import { SITE, SUBSTACK } from '../config.mjs';
import { escapeHtml, shortDate } from '../text.mjs';
import { page, jsonLd, star } from './layout.mjs';
import { featuredEssay, essayRows } from './essays.mjs';
import { personGraph } from './schema.mjs';
import { STOPS, SALE_STEPS } from './story.mjs';

const EMAIL = 'jack@saltcreekadvisory.com';
const ROWS_ON_HOME = 4;
const SECONDS_PER_MINUTE = 60;

const PORTRAIT_SIZES = '(min-width: 760px) min(52svh, 42vw), 92vw';
const PORTRAIT_SET = '/assets/jack-560.webp 560w, /assets/jack-900.webp 900w, /assets/jack-1400.webp 1400w';

const hero = latest => `<section class="hero" id="top" data-hero aria-labelledby="name">
  <div class="flag">
  <i class="stripe stripe-a" aria-hidden="true"></i>
  <i class="stripe stripe-b" aria-hidden="true"></i>
  <h1 class="name" id="name"><span class="name-jack"><span>Jack</span></span> <span class="name-pitts"><span>Pitts</span></span></h1>
  <div class="portrait"><img src="/assets/jack-900.webp" srcset="${PORTRAIT_SET}" sizes="${PORTRAIT_SIZES}" width="900" height="1083" alt="Jack Pitts, smiling, in a navy checked blazer and open collar" fetchpriority="high"></div>
  </div>
  <div class="hero-foot">
    <p class="hero-line">Every company has a making&nbsp;of. <br>Here’s mine, so far.</p>
    <div class="hero-intro">
      <p>I run Salt Creek Advisory with my brother, Connor. We help owners of family- and founder-owned businesses sell their companies. I also host two podcasts and publish a weekly essay on Sundays.</p>
      <p class="hero-links"><a class="text-link" href="/writing/${latest.slug}">Read my latest essay</a><a class="text-link" href="#salt-creek">Own a business?</a></p>
    </div>
  </div>
</section>`;

const road = () => `<section class="road" id="road" data-road aria-labelledby="road-title">
  <div class="stage" aria-hidden="true">
    <canvas data-map></canvas>
  </div>
  <nav class="cities" aria-label="Jump to a city">${STOPS.map((stop, i) => `<a href="#stop-${i + 1}" data-city="${i}">${stop.city}</a>`).join('')}</nav>
  <div class="road-intro"><h2 id="road-title">La Grange Park, Nashville, St.&nbsp;Louis, London, New&nbsp;York, and home to Chicago.</h2></div>
  <ol class="stops">
${STOPS.map((stop, i) => `    <li class="stop" id="stop-${i + 1}" data-stop data-lon="${stop.lon}" data-lat="${stop.lat}" data-zoom="${stop.zoom}" data-city="${stop.city}">
      <div class="stop-card"><p class="meta"><span>${stop.city}</span><span>${stop.when}</span></p><h3>${stop.title}</h3>${stop.text.map(t => `<p>${t}</p>`).join('')}</div>
    </li>`).join('\n')}
  </ol>
</section>`;

const firm = () => `<section class="firm" id="salt-creek" data-firm data-tone="navy" aria-labelledby="firm-title">
  <div class="firm-panel">
    <figure class="creek">
      <img src="/assets/salt-creek-1800.webp" srcset="/assets/salt-creek-900.webp 900w, /assets/salt-creek-1800.webp 1800w" sizes="(min-width: 821px) 58vw, 92vw" width="1800" height="1155" loading="lazy" decoding="async" alt="Salt Creek in early fall, shallow water running past rocks and turning trees">
      <figcaption><b>This is Salt Creek.</b> Connor and I grew up by it, and we named the firm after&nbsp;it. <small>Elmhurst, a few towns upstream of home, October 2026. <a href="https://commons.wikimedia.org/wiki/File:Salt_Creek_north_from_IPP_Main_Stem_-_Elmhurst-Villa_Park,_IL_-_October_2026.jpg" rel="noopener">Photo by AlphaBeta135</a>, <a href="https://creativecommons.org/licenses/by/4.0/" rel="noopener license">CC&nbsp;BY&nbsp;4.0</a>, cropped.</small></figcaption>
    </figure>
    <div class="firm-open">
      <h2 id="firm-title" data-words>A family business that sells family businesses.</h2>
      <div>
        <p>Our grandfather was a union sheet metal worker who started his own four-person company, and our dad and uncle worked with him. Those are the people we wanted to work for.</p>
        <p>So Connor and I started Salt Creek Advisory, a family-owned investment bank in Chicago. We represent owners of private companies with $2 million to $75 million in revenue when they decide to sell, and we never represent buyers.</p>
      </div>
    </div>
    <div class="people">
      <img src="/assets/connor-pitts.webp" width="840" height="941" loading="lazy" decoding="async" alt="Connor Pitts, co-founder of Salt Creek Advisory">
      <div>
        <h3>You work with both of us.</h3>
        <p>Connor worked on more than 50 early childhood education transactions on the buyer’s side at Cadence Education, and in investment banking at Brown Gibbons Lang &amp; Company. He joined me full-time in September 2026. I came from private equity, where my job was finding companies to buy.</p>
        <p>We do the work ourselves, from the first conversation to closing. Our senior advisors get involved when a deal falls in their space. In their own careers, before working with us, they led or were involved in more than 145 acquisitions between them.</p>
        <p><a class="text-link" href="https://saltcreekadvisory.com/team" rel="noopener">Meet the whole team</a></p>
      </div>
    </div>
    <div class="sale">
      <div class="sale-aside"><h3>How a sale goes</h3><div class="sale-count" aria-hidden="true"><div data-reel>${SALE_STEPS.map((_, i) => `<span>${i + 1}</span>`).join('')}</div></div>
        <p><a href="https://saltcreekadvisory.com/process" rel="noopener">The full process, on the firm’s site</a></p></div>
      <ol class="sale-steps">
${SALE_STEPS.map(step => `        <li data-step><h4>${step.title}</h4><p>${step.text}</p></li>`).join('\n')}
      </ol>
    </div>
    <div class="firm-close">
      <a class="firm-logo" href="https://saltcreekadvisory.com" rel="noopener"><img src="/assets/saltcreek-logo-white.webp" alt="Salt Creek Advisory" width="720" height="569" loading="lazy" decoding="async"></a>
      <div>
        <p class="firm-ask">Thinking about selling, this year or in five?</p>
        <p class="firm-meet">We love meeting business owners in person.</p>
        <p class="actions"><a class="btn" data-magnet href="https://saltcreekadvisory.com/book-a-call" rel="noopener"><span>Book a call</span></a><a class="text-link" href="https://saltcreekadvisory.com/articles" rel="noopener">Read our guides for owners</a></p>
        <p class="fine">No advisor can promise a price or a closing. Salt Creek Advisory LLC is not a bank that takes deposits, and is not a broker-dealer registered with FINRA or the SEC. <a href="/disclosures.html">Disclosures</a></p>
      </div>
    </div>
  </div>
</section>`;

const episodeMinutes = seconds => (seconds ? `${Math.max(1, Math.round(seconds / SECONDS_PER_MINUTE))} min` : '');

function episodeItem(episode, show) {
  const title = escapeHtml(episode.title);
  const details = `<span class="ep-title">${title}</span><span class="meta"><time datetime="${episode.published}">${shortDate(episode.published)}</time><span>${episodeMinutes(episode.seconds)}</span></span>`;
  if (!episode.audio) return `<li class="ep"><div>${details}</div></li>`;
  return `<li class="ep"><button type="button" data-play data-src="${escapeHtml(episode.audio)}" data-title="${title}" data-show="${escapeHtml(show.name)}" data-seconds="${episode.seconds}" aria-label="Play ${title}"><i class="play" aria-hidden="true"></i><span class="ep-text">${details}</span></button></li>`;
}

const showCard = show => `<article class="show" aria-labelledby="show-${show.id}">
  <div class="show-cover" data-tilt><img src="${show.cover}" alt="${escapeHtml(show.name)} cover art" width="${show.coverSize}" height="${show.coverSize}" loading="lazy" decoding="async"></div>
  <div class="show-text">
    <h3 id="show-${show.id}">${escapeHtml(show.name).replace(/ (Hosted by .+)$/, ' <small>$1</small>')}</h3>
    <p>${escapeHtml(show.summary)}</p>
    <p class="show-links">${show.links.map(([label, href]) => `<a href="${href}" rel="noopener" aria-label="${escapeHtml(show.name)}: ${label}">${label}</a>`).join('')}</p>
  </div>
  ${show.episodes.items.length ? `<ul class="eps" aria-label="Recent episodes of ${escapeHtml(show.name)}">${show.episodes.items.map(e => episodeItem(e, show)).join('')}</ul>` : ''}
</article>`;

const podcasts = shows => `<section class="podcasts" id="podcasts" aria-labelledby="podcasts-title">
  <h2 id="podcasts-title" data-words>I like asking people how they built it.</h2>
  ${shows.map(showCard).join('\n')}
  <p class="podcasts-note">Want to be a guest on The Making Of? Here’s <a href="https://themakingofhostedbyjackpitts.com/#guests" rel="noopener">what I look for and how to reach out</a>. I also started Private Markets Origination Professionals, a group for people who work in deal sourcing and origination.</p>
</section>`;

const writing = essays => `<section class="home-writing" id="writing" aria-labelledby="writing-title">
  <div class="section-head"><h2 id="writing-title" data-words>Then I write about the week.</h2><p>A free weekly essay, out on Sundays. Mostly personal.</p></div>
  ${featuredEssay(essays[0])}
  ${essayRows(essays.slice(1, 1 + ROWS_ON_HOME), { hasSummaries: false })}
  <p class="actions"><a class="btn" data-magnet href="/writing"><span>All ${essays.length} essays</span></a><a class="text-link" href="${SUBSTACK}/subscribe" rel="noopener">Get the next one by email</a></p>
</section>`;

const contact = () => `<section class="contact" id="contact" data-tone="sky" aria-labelledby="contact-title">
  <div class="contact-main">
    <h2 id="contact-title" data-words>Let’s talk.</h2>
    <p>Email is simplest. Tell me a little about what you’re working on, and if it makes sense to talk, we’ll set up a time. I’d also like to know more owners and dealmakers in Chicago, so reach out if that’s you.</p>
    <p class="email"><a data-magnet href="mailto:${EMAIL}"><span>${EMAIL.replace('@', '<wbr>@')}</span></a><button type="button" data-copy="${EMAIL}"><span data-copy-label>Copy</span></button><span class="sr-only" role="status" data-copy-status></span></p>
  </div>
  <ul class="doors">
    <li><a href="https://saltcreekadvisory.com/book-a-call" rel="noopener"><b>Thinking about selling your business</b><span>Book time with Connor or me on the firm’s site</span></a></li>
    <li><a href="https://themakingofhostedbyjackpitts.com/#guests" rel="noopener"><b>Podcast guests</b><span>What I look for, and how to reach out</span></a></li>
    <li><a href="https://www.linkedin.com/in/jack-pitts" rel="noopener me"><b>LinkedIn</b><span>in/jack-pitts</span></a></li>
    <li><a href="https://www.instagram.com/thejackpitts" rel="noopener me"><b>Instagram</b><span>@thejackpitts</span></a></li>
    <li><a href="https://www.instagram.com/saltcreekadvisory" rel="noopener"><b>Salt Creek Advisory on Instagram</b><span>@saltcreekadvisory</span></a></li>
  </ul>
  <section class="press" aria-labelledby="press-title">
    <h3 id="press-title">Short bio, for hosts and event organizers</h3>
    <p>Jack Pitts is co-founder and principal of Salt Creek Advisory, a family-owned, Chicago-based investment bank he runs with his brother, Connor. The firm represents owners of family- and founder-owned businesses in the lower middle market when they sell their companies. Jack hosts two podcasts, The Making Of Hosted by Jack Pitts and Lower Middle Market Brief, and writes on Substack. Before Salt Creek Advisory, he worked in private equity business development in London and New York, including at Blue Wolf Capital, Coastal Partners and Kingfish Capital, and was an investment banking intern at ButcherJoseph &amp; Co. He graduated cum laude from Vanderbilt University.</p>
    <p class="actions"><a class="text-link" href="/assets/headshot.jpg" download="jack-pitts-headshot.jpg">Download headshot</a><a class="text-link" href="mailto:${EMAIL}?subject=Interview%20or%20speaking%20request">Interview or speaking request</a></p>
  </section>
</section>`;

const player = () => `<div class="player" data-player hidden role="region" aria-label="Podcast player">
  <button type="button" data-player-toggle aria-label="Pause"><i class="play" aria-hidden="true"></i></button>
  <div class="player-text"><b data-player-title></b><span data-player-show></span></div>
  <label class="player-seek"><span class="sr-only">Position in episode</span><input type="range" min="0" max="1000" value="0" data-player-seek></label>
  <span class="player-time" data-player-time>0:00</span>
  <button type="button" class="player-close" data-player-close aria-label="Close player"></button>
</div>`;

export function homePage({ essays, shows }) {
  return page({
    className: 'home', scripts: ['js/home.js'],
    preload: `<link rel="preload" as="image" imagesrcset="${PORTRAIT_SET}" imagesizes="${PORTRAIT_SIZES}" fetchpriority="high">\n`,
    meta: {
      title: 'Jack Pitts, Co-Founder of Salt Creek Advisory in Chicago',
      description: 'Jack Pitts co-founded Salt Creek Advisory, a Chicago investment bank that represents family- and founder-owned businesses. He also hosts two podcasts and writes essays.',
      canonical: `${SITE}/`, type: 'profile',
      extra: '\n<meta property="profile:first_name" content="Jack">\n<meta property="profile:last_name" content="Pitts">',
    },
    body: [jsonLd(personGraph()), hero(essays.items[0]), road(), firm(), podcasts(shows), writing(essays.items), contact(), player()].join('\n'),
  });
}
