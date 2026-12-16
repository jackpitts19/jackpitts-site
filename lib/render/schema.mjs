// Structured data for the homepage: who Jack is, where he works, and the two podcasts.
import { SITE, SUBSTACK, SHOWS } from '../config.mjs';

const JACK = { '@id': `${SITE}/#jack` };

const podcast = show => {
  const [[, url], ...others] = show.links;
  return {
    '@type': 'PodcastSeries', '@id': `${SITE}/#podcast-${show.id}`, name: show.name, url, webFeed: show.feed,
    author: JACK, sameAs: others.map(([, href]) => href), image: `${SITE}${show.cover}`,
  };
};

const person = () => ({
  '@type': 'Person', ...JACK, name: 'Jack Pitts', url: `${SITE}/`,
  image: { '@type': 'ImageObject', url: `${SITE}/assets/headshot.jpg`, width: 628, height: 784, caption: 'Jack Pitts' },
  jobTitle: 'Co-Founder & Principal, Salt Creek Advisory',
  worksFor: {
    '@type': 'Organization', '@id': 'https://saltcreekadvisory.com/#organization', name: 'Salt Creek Advisory',
    url: 'https://saltcreekadvisory.com', sameAs: ['https://www.instagram.com/saltcreekadvisory'],
  },
  alumniOf: { '@type': 'CollegeOrUniversity', name: 'Vanderbilt University', url: 'https://www.vanderbilt.edu' },
  homeLocation: { '@type': 'City', name: 'Chicago' },
  sameAs: ['https://saltcreekadvisory.com/team', 'https://www.linkedin.com/in/jack-pitts', 'https://www.instagram.com/thejackpitts', `${SUBSTACK}/`],
  description: 'Jack Pitts co-founded Salt Creek Advisory with his brother, Connor Pitts. The firm represents owners of family- and founder-owned lower-middle-market businesses selling their companies. He hosts The Making Of Hosted by Jack Pitts and Lower Middle Market Brief, and writes personal essays.',
  knowsAbout: ['Sell-side M&A', 'Lower middle market', 'Selling a family-owned business', 'Mergers and acquisitions advisory'],
  sibling: { '@type': 'Person', '@id': 'https://saltcreekadvisory.com/#connor-pitts', name: 'Connor Pitts' },
});

export const personGraph = () => ({
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebSite', '@id': `${SITE}/#website`, url: `${SITE}/`, name: 'Jack Pitts', alternateName: 'thejackpitts.com', publisher: JACK },
    { '@type': 'ProfilePage', '@id': `${SITE}/#profile`, url: `${SITE}/`, name: 'Jack Pitts', isPartOf: { '@id': `${SITE}/#website` }, mainEntity: JACK },
    person(),
    ...SHOWS.map(podcast),
  ],
});
