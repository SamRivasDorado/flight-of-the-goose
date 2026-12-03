# Goose website

The public website for Goose: one page with five tabs (Overview, Features, Why Goose, Security, FAQ). Plain HTML and CSS with a few lines of script, no build step.

- `index.html` — the whole site in English. Colours follow the app's "Goose feather" palette; fonts are Fraunces and Geologica, as in the app.
- `es/index.html` — the same page in Spanish, at /es/. The EN/ES button in the header and a link in the footer switch between the two, and both pages name each other with `hreflang`. Its "Iniciar sesión" links open the app in Spanish (`/app/?lang=es`), and a request sent from it gets its approval email in Spanish. When you change the English page, make the same change here.
- `img/app/` — screenshots of the app, light and dark (`*-dark.webp`), taken from a demo workspace for an invented company, Alder Ridge Consulting. Every person, client and project in them is made up.
- `img/app/es/` — the same views in Spanish, from the Spanish sample workspace renamed to Alder Ridge Consulting, used by `es/index.html`.
- `img/goose.webp` — the goose mascot (transparent background), shown on Overview and Why Goose. The favicon and tiles are made from the same drawing. `img/goose.svg` is the older traced goose, no longer used by the page.

## How it is published

The workflow `.github/workflows/pages.yml` puts this folder at the root of https://flightofthegoose.com and the built app under `/app/` (the "Sign in" links go there; "Request access" is the form in the website itself, which saves the request in Supabase). It also writes the `CNAME` file for the domain.

When you retake the screenshots in img/app or img/app/es, bump the date in `?v=` (and `SHOTS_V` in the script) in index.html or es/index.html, so browsers fetch the new pictures instead of their saved copies.
