# Site source

Edit files here, then run the build. The HTML files in the repository root and in
the page folders (`/pricing/`, `/healthcare/` and so on) are generated: changes
made to them directly are lost on the next build.

    cd _src
    npm install
    npm run build      # writes the live site into the repository root
    npm run preview    # writes one self-contained page to _src/.preview/

- `site.mjs`: page titles, descriptions, menu highlights and company details
- `pages/`: the body of each page
- `insights/`: the body of each article (titles and dates are in `site.mjs`)
- `partials/`: header and footer
- `css/`, `js/`: joined into `assets/site.css` and `assets/app.js`

GitHub Pages does not publish folders that start with an underscore.
