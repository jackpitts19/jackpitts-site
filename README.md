# thejackpitts.com

Jack Pitts' personal site. No framework: pages are rendered by small Vercel functions from templates in `lib/render/`.

    npm install
    npm run dev        # http://localhost:8765
    npm test
    npm run snapshot   # refresh the saved copy of the essays and episodes

## Where things are

| To change | Edit |
| --- | --- |
| The story, cities and sale steps | `lib/render/story.mjs` |
| The rest of the homepage | `lib/render/home.mjs` |
| The writing pages | `lib/render/essays.mjs` |
| Feeds, podcast links | `lib/config.mjs` |
| Styles, animation | `public/assets/site.css`, `public/assets/js/` |
| Privacy, disclosures, 404, older posts | `public/` |

## How essays get here

Publish on Substack. That's it. The site reads the Substack feed when a page is requested and keeps the result for about five minutes, so a new post shows up by itself.

If Substack can't be reached, the site serves `content/*.json`, the last saved copy. `/api/health` says whether the feeds are being read live (200) or not (503). `.github/workflows/writing.yml` refreshes the saved copy every six hours, checks that the live site shows the newest essay, and fails if it doesn't, which makes GitHub email the repo owner.

Essays are readable here, and their canonical link points to the Substack original.

## Credits

Map: Natural Earth and US Census shapes; rivers from the USGS National Hydrography Dataset (public domain), built with `tools/build-map.mjs`.
Creek photo: "Salt Creek north from IPP Main Stem" by AlphaBeta135, CC BY 4.0, cropped. The credit on the page has to stay with the photo.
