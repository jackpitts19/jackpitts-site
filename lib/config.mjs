// Everything that identifies the site and its feeds, in one place.
export const SITE = 'https://thejackpitts.com';
export const TIME_ZONE = 'America/Chicago';

export const SUBSTACK = 'https://thejackpitts.substack.com';
export const ESSAY_FEED = `${SUBSTACK}/feed`;
export const ESSAY_URL_PREFIX = `${SUBSTACK}/p/`;

export const SHOWS = [
  {
    id: 'making-of',
    name: 'The Making Of Hosted by Jack Pitts',
    feed: 'https://api.riverside.fm/hosting/wMWn2YqB.rss',
    cover: '/assets/tmo-logo.webp',
    coverSize: 560,
    summary: 'Conversations with founders, business owners and operators about how they built their companies. A lot of the guests run service businesses or family businesses, the kind of companies people don’t always think about.',
    links: [
      ['Website', 'https://themakingofhostedbyjackpitts.com/'],
      ['Spotify', 'https://open.spotify.com/show/4vUJmF28QI4N7WViFmFofH'],
      ['Apple Podcasts', 'https://podcasts.apple.com/us/podcast/the-making-of-hosted-by-jack-pitts/id1853933144'],
      ['YouTube', 'https://www.youtube.com/channel/UC0Oo8G_-OHHekbC5kpyIRBg'],
      ['Instagram', 'https://www.instagram.com/themakingofhostedbyjackpitts'],
    ],
  },
  {
    id: 'brief',
    name: 'Lower Middle Market Brief',
    feed: 'https://api.riverside.com/hosting/SCQy5vMa.rss',
    cover: '/assets/lmmb-logo.webp',
    coverSize: 480,
    summary: 'My newer show, about lower-middle-market deals, what’s happening in the market, and the people working in the industry.',
    links: [
      ['Spotify', 'https://open.spotify.com/show/0346Msd0zGSseN8XNyDzc4'],
      ['Apple Podcasts', 'https://podcasts.apple.com/us/podcast/lower-middle-market-brief/id6801373572'],
    ],
  },
];
