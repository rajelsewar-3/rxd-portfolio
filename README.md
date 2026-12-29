# R-Xtreme Digital

Open docs/index.html in a browser. The docs folder is the complete site. No build or server is required. For the optional layout tests, install Node.js, Chrome and Edge, then run `npm.cmd ci` and `npm.cmd test` from this folder.

## Portfolio content

- The logo and About Me each occupy one screen. About Me sizes the complete letter between the navigation and social bar when the font loads or the viewport changes. The two-column layout starts at the fifth paragraph. Very short screens use continuous text. At large zoom levels the section can grow to keep the text readable.
- Edit the bio, Niches copy, playlist cards, contact links and social metadata in [docs/index.html](docs/index.html). The bio uses Caveat and has controls to skip or replay the handwriting. The channel name, YouTube series and links are in the initial HTML for search crawlers.
- [docs/content.js](docs/content.js) contains the Current Forecast lists and collaborators. For a collaborator, add an object like `{name:"Name", logo:"assets/headshot.webp", url:"https://example.com"}`. This hides the placeholder cards.
- Intro playback selects one MP4 from 1080p, 1440p and 4K based on viewport, display density and data saver. Source audio is preserved. Playback starts muted and returns to the lossless logo on pause or completion. The original files stay outside the public folder.
- The DJ records use the artwork for [Harry’s House](https://open.spotify.com/album/5r36AJ6VOJtp00oxSkBZ5h) and [Goodbye & Good Riddance](https://open.spotify.com/album/24X4IZGu9QcQ8pVf9dFAGg). Select a record to stop or restart the spin. Album titles open Spotify. No audio is fetched for the records.
- The Commit Log shows GitHub contributions, including activity other than commits. When the section approaches the viewport, the browser requests the past year from the [GitHub Contributions API](https://github-contributions-api.jogruber.de/) using the public username. It uses a dated local snapshot when offline. Update forecast.snapshot along with the username if switching accounts.
- The share image is [docs/assets/preview.jpg](docs/assets/preview.jpg). The canonical, Open Graph, structured data, robots.txt and sitemap.xml URLs assume HTTPS on r-xtreme-digital.com. Check the live preview and sitemap after deploying.
- Each series has its own folder under `docs/` containing `index.html` and a 1200 × 630 `share.jpg`. Edit that HTML for the series introduction, search copy, social tags, breadcrumbs and playlist. Keep the playlist link in sync with its card on the homepage. The card opens YouTube and the link beneath it opens the series page.
- When adding a series, also update [the sitemap](docs/sitemap.xml), links between series and the homepage. [series.css](docs/series.css) styles these pages and [menu.js](docs/menu.js) controls navigation across the site. No build step is needed.
- Run `node seo.test.cjs` for the local pages and `node seo.test.cjs https://r-xtreme-digital.com/` for the published versions. These browser tests check metadata, structured data, mobile navigation, links and social images.
- Scrolling uses native inertia and display-synced rendering. Reduced motion mode disables the intro autoplay, writing animation, rubber-band feedback and deck motion.

## Artwork sources

- The album covers come from the Spotify album pages linked above.
- PlayStation Store portrait banners for [Fortnite](https://store.playstation.com/en-us/product/UP1477-PPSA01922_00-FNBNDL0000000000/), [EA Sports FC 27](https://store.playstation.com/en-us/product/UP0006-PPSA34015_00-27STANDARDBUNDLE) and [Grand Theft Auto VI](https://store.playstation.com/en-us/product/EP1004-PPSA01547_00-GTAVISTANDARD001/).
- TV promotional artwork via TVmaze for [Blue Bloods](https://www.tvmaze.com/shows/100/blue-bloods), [Black Clover](https://www.tvmaze.com/shows/31396/black-clover) and the [HBO Harry Potter series](https://www.tvmaze.com/shows/68803/harry-potter).
- The references identify the source artwork. Reuse permissions for the third-party images have not been verified.
- Font licenses are alongside Space Grotesk, Caveat and Inconsolata in docs/assets.

## Getting started on Windows

For a new computer, install [Git for Windows](https://git-scm.com/download/win) and open PowerShell. If you already have the repository, go straight to [Each update](#each-update).

```powershell
git clone https://github.com/rajelsewar-3/rxd-portfolio.git
cd rxd-portfolio
git status
```

Complete the GitHub sign-in prompt. Never put credentials in the site files.

## Publish and connect r-xtreme-digital.com

1. In repository Settings → Pages, choose Deploy from a branch, main, /docs, then Save. Check the generated URL. [Publishing source guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
2. [Verify the domain](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages) in GitHub account settings using the provided TXT record. In repository Settings → Pages save r-xtreme-digital.com as the custom domain before changing web traffic.
3. At the active DNS provider (GoDaddy if it hosts your DNS), save a copy of current records. Changing web records redirects existing traffic. When ready, replace conflicting website records only. Preserve mail, verification and unrelated records. Use these [GitHub Pages DNS targets](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site).

| Type | Name | Value |
|---|---|---|
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| CNAME | www | rajelsewar-3.github.io |

4. Keep the primary domain in [docs/CNAME](docs/CNAME). Once the certificate is ready, enable Enforce HTTPS and test both addresses.

## Each update

Start with `git pull --ff-only`. Edit files, preview locally, then run the following. Update the commit message to describe your change.

```powershell
npm.cmd test
git status
git add docs
git diff --cached --stat
git commit -m "Update series and creator bio"
git push
```

Check the deployment under Actions and open the live site.
