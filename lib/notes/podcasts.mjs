// Facts come from each show's own feed and Apple Podcasts. Re-check them, then change `updated`.
const apple = path => `https://podcasts.apple.com/us/podcast/${path}`;

export const podcasts = {
  slug: 'best-podcasts-selling-a-business',
  title: 'The Best Podcasts About Selling a Business in 2026',
  description: 'Eight active podcasts about selling a business and lower middle market M&A, sorted by who each one is for, with host, focus and number of episodes.',
  published: '2026-12-16', updated: '2026-12-16',
  answer: [
    'If you own a company and might sell it, start with <b>Built to Sell Radio</b>, where each week a founder who recently sold explains what went right and wrong. For the mechanics of a sale, go to <b>M&amp;A Talk</b>. To understand how buyers think, go to <b>Acquiring Minds</b>.',
    'Every show here put out an episode between October and December 2026. They’re sorted by who they’re for, not ranked.',
  ],
  columns: ['Podcast', 'Host', 'Best for', 'Episodes'],
  groups: [
    { heading: 'If you own a business', items: [
      { name: 'Built to Sell Radio', url: apple('built-to-sell-radio/id1018988393'), cells: ['John Warrillow', 'Owners who want to hear from founders who sold', '577'],
        text: 'A weekly interview with an entrepreneur who recently sold a company: why they sold, what they did right and what they got wrong. Recent episodes cover a remodeler that sold for 3.7 times EBITDA and a $50 million deal that nearly died after signing.' },
      { name: 'M&A Talk', url: apple('m-a-talk-1-podcast-on-selling-a-business/id1602951517'), cells: ['Morgan & Westfield', 'Owners who want the how-to', '273'],
        text: 'Practical episodes on getting ready for a sale, financing and deal terms, from an M&amp;A firm that sells small and mid-sized companies. One recent episode lays out a two-year plan to prepare a business for sale.' },
      { name: 'The Deal Podcast', url: apple('the-deal-podcast/id1839586881'), cells: ['Joshua Wilson', 'Family business owners', '103'],
        text: 'Conversations with founders, family business owners, investors, lenders and lawyers about buying, selling and building lower middle market companies. The host is an M&amp;A advisor.' },
    ] },
    { heading: 'If you want to know how buyers think', items: [
      { name: 'Acquiring Minds', url: apple('acquiring-minds/id1569715379'), cells: ['Will Smith', 'Hearing from people who buy small companies', '519'],
        text: 'Interviews, twice a week, with people who bought a business instead of starting one. Owners can use it to hear what a first-time buyer worries about, including how the purchase gets paid for.' },
      { name: 'Masters in Small Business M&A', url: apple('masters-in-small-business-m-a/id1624091278'), cells: ['Peter Lehrman', 'Interviews with investors and bankers', '25'],
        text: 'Peter Lehrman founded Axial, an online marketplace for buying and selling private companies. The guests are investors, investment bankers and professors who work on small deals.' },
    ] },
    { heading: 'If you work in deals', items: [
      { name: 'Middle Market Musings', url: apple('middle-market-musings/id1565379000'), cells: ['Andy Greenberg and Charlie Gifford', 'Bankers and private equity', '103'],
        text: 'One host works in investment banking and the other in private equity. They interview people from across the middle market, from independent investment banks to lenders.' },
      { name: 'Middle Market Growth', url: apple('middle-market-growth/id1289304736'), cells: ['Association for Corporate Growth', 'Market trends', '207'],
        text: 'Interviews about what is changing for midsize companies and M&amp;A, sector by sector. A recent episode looks at the 2027 outlook for private equity.' },
      { name: 'The M&A Source Podcast', url: apple('the-m-a-source-podcast/id1506930053'), cells: ['M&A Source', 'Business brokers and advisors', '33'],
        text: 'Made by a nonprofit that trains the people who sell small and mid-sized businesses, so most episodes are aimed at them and not at owners.' },
    ] },
  ],
  after: `<h2>My own podcasts</h2>
<p>I host two shows, so I left both out of the list. <a href="${apple('the-making-of-hosted-by-jack-pitts/id1853933144')}" rel="noopener">The Making Of Hosted by Jack Pitts</a> is conversations with founders and business owners about how they built their companies. <a href="${apple('lower-middle-market-brief/id6801373572')}" rel="noopener">Lower Middle Market Brief</a> covers deals and the people who work on them.</p>
<h2>How I picked these</h2>
<p>A show had to be about buying, selling or investing in private companies, and it had to have a new episode since October 1, 2026. Episode counts are from Apple Podcasts on December 16, 2026. Several of these hosts sell M&amp;A services, as I do, so keep that in mind as you listen. Nobody paid to be here.</p>`,
};
