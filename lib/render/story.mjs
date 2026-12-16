// The words and places behind the map, and the steps of a sale. Edit the story here.
export const STOPS = [
  {
    city: 'La Grange Park', when: 'Growing up', lon: -87.868, lat: 41.834, zoom: 190, title: 'Grew up here.',
    text: ['I grew up in La Grange Park, just outside Chicago, with Salt Creek running along the edge of town. My brother, Connor, is two years older than me. It was football, basketball and being outside, pretty much all the time. I’m still a big Bears and Cubs fan.',
      'Our family has two dogs: Addie, a pitbull-boxer mix, and Harvey, a dachshund who ended up as Salt Creek Advisory’s mascot.'],
  },
  {
    city: 'Nashville', when: 'College', lon: -86.78, lat: 36.16, zoom: 3, title: 'Vanderbilt.',
    text: ['I went to Vanderbilt and graduated cum laude in 2025, with a degree in Human and Organizational Development and a minor in business. Nashville is a great city, and I’m a big Vanderbilt football and basketball fan.',
      'I also started a nonprofit called Trash Troopers. We picked up trash on college campuses. That was the whole idea.'],
  },
  {
    city: 'St. Louis', when: 'Summer 2024', lon: -90.2, lat: 38.63, zoom: 3.2, title: 'Investment banking intern.',
    text: ['I have a lot of family in St. Louis, and I spent the summer before senior year there as an investment banking intern at ButcherJoseph&nbsp;&amp;&nbsp;Co.',
      'I got to work on some cool deals. I also noticed that the people who did best were the ones who owned something and took the risk. I wanted to do that myself.'],
  },
  {
    city: 'London', when: 'Senior year, fall 2024', lon: -0.12, lat: 51.5, zoom: 3.4, title: 'A semester abroad.',
    text: ['I spent the fall of senior year studying in London and working for a private equity firm that invested in cold chain logistics. That’s where I learned business development and deal sourcing.',
      'I lived in Elephant and Castle and loved Borough Market. I got to about 18 countries that semester, and Marrakesh was one of my favorites. I’m at around 30 now, and I still look for reasons to go back to London.'],
  },
  {
    city: 'New York', when: '2025', lon: -74, lat: 40.71, zoom: 3.8, title: 'Private equity deal origination.',
    text: ['After Vanderbilt I worked in business development and deal origination at private equity firms, including Blue Wolf Capital, Coastal Partners and Kingfish Capital. I spent that time talking with business owners on behalf of buyers, and I wanted to work for the owners instead.',
      'I lived on the Lower East Side. Great culture, great people. I love New York.'],
  },
  {
    city: 'Chicago', when: 'Now', lon: -87.65, lat: 41.88, zoom: 5.2, title: 'Back home.',
    text: ['So I came home and started Salt Creek Advisory. Connor joined full-time in September 2026, and the two of us run it together.',
      'I have Midwest roots, and I’m back in the Chicago suburbs building the business. Who knows where the future takes me?'],
  },
];

const guide = (slug, label) => `<a href="https://saltcreekadvisory.com/articles/${slug}" rel="noopener">${label}</a>`;

export const SALE_STEPS = [
  { title: 'Get the business ready', text: `We go through the numbers and tell you what the business is likely worth and what would make it worth more. Often that means making it ${guide('reduce-owner-dependence-before-selling-2026', 'less dependent on its owner')}. Sometimes the answer is to wait.` },
  { title: 'Find buyers who fit', text: `${guide('strategic-buyer-vs-private-equity-buyer-2026', 'Strategic buyers, family offices and private equity firms')} want different things. We build the buyer list around your company.` },
  { title: 'Run a competitive process', text: `We bring qualified buyers in at the same time, with the same information, so you have offers to compare. ${guide('m-and-a-auction-process-explained-2026', 'How a competitive process works')}.` },
  { title: 'Weigh the offers', text: `We go through offers and ${guide('letter-of-intent-selling-a-business-2026', 'letters of intent')} on price, terms and fit, not only the headline number.` },
  { title: 'Get it closed', text: 'We run the data room and coordinate due diligence with your accountant and lawyer, while you keep running the business.' },
];
