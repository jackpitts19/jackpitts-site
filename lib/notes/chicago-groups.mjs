// Facts come from each group's own website. Re-check them, then change `updated`.
export const chicagoGroups = {
  slug: 'chicago-groups-business-owners-dealmakers',
  title: 'Chicago Groups for Business Owners and Dealmakers',
  description: 'Six Chicago groups for business owners, family businesses and M&A professionals: who each one is for, what it takes to join, and what it offers.',
  published: '2026-12-16', updated: '2026-12-16',
  answer: [
    'If you own a company in Chicago, look at <b>EO Chicago</b> once you pass $1 million in revenue, <b>Vistage</b> for a coached CEO group, or <b>Loyola’s Family Business Center</b> if relatives work in the company. If you work on deals, start with <b>ACG Chicago</b>.',
    'They’re sorted by who they’re for, not ranked.',
  ],
  columns: ['Group', 'Who it’s for', 'Good to know'],
  groups: [
    { heading: 'For business owners', items: [
      { name: 'EO Chicago', url: 'https://eonetwork.org/chicago', cells: ['Founders and owners', '$1M+ in annual revenue'],
        text: 'The Chicago chapter of the Entrepreneurs’ Organization has more than 120 members. The center of it is the forum, a confidential group of six to eight owners. You have to own, have founded or control a business with at least $1 million in revenue in the last fiscal year. It’s a nonprofit run by its members.' },
      { name: 'Vistage Chicago', url: 'https://www.vistage.com/membership/vistage-group-locations/chicago/', cells: ['CEOs and owners', 'Groups of 12 to 16'],
        text: 'Vistage puts leaders from companies that don’t compete into peer groups with a coach. It has separate programs for companies with $1 million to $4 million in revenue and for those above $5 million.' },
      { name: 'Loyola University Chicago Family Business Center', url: 'https://www.luc.edu/familybusiness/', cells: ['Family businesses', '$7,500 a year, for the whole family business'],
        text: 'Part of Loyola’s Quinlan School of Business. It runs confidential peer groups with professional facilitators, along with mentoring, conferences and programs for the next generation. One membership covers the whole business, not one person.' },
    ] },
    { heading: 'For people who work on deals', items: [
      { name: 'ACG Chicago', url: 'https://www.acg.org/chicago', cells: ['Middle market dealmakers', '750+ members'],
        text: 'ACG Chicago is the largest chapter of the Association for Corporate Growth. Members include private equity investors, lenders, advisors and company executives. Its events include conferences built around meeting people who do deals.' },
      { name: 'MBBI Illinois', url: 'https://members.mbbi.org/illinois-who-we-are', cells: ['Business brokers and M&A advisors', 'Companies worth $100K to $25M'],
        text: 'The Illinois chapter of Midwest Business Brokers and Intermediaries is for professionals who help owners of companies valued between $100,000 and $25 million. It holds networking lunches in the suburbs, education sessions and social events.' },
      { name: 'Exit Planning Institute, Chicago chapter', url: 'https://exit-planning-institute.org/chapter/epi-chicago-chapter', cells: ['Advisors who help owners plan an exit', 'Events free for members'],
        text: 'Attorneys, wealth advisors, valuation experts and others who help owners get ready to leave a business. Its October 2026 session in the Loop ran two hours and cost $65, or nothing for members.' },
    ] },
  ],
  after: `<h2>One I started</h2>
<p>I started Private Markets Origination Professionals, a group for people who work in deal sourcing and origination. I left it out of the list because it’s mine. If that’s your job, <a href="mailto:jack@saltcreekadvisory.com">email me</a>.</p>
<h2>How I put this together</h2>
<p>Everything here comes from each group’s own website, checked on December 16, 2026. Prices and rules change, so confirm them before you apply. Nobody paid to be here. If you run a Chicago group for owners or dealmakers that belongs on this page, tell me.</p>`,
};
