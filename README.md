# garrette27.github.io

The CV of Garrette Jayson Encomienda, on one page: https://garrette27.github.io

It also holds one of the projects on that page, [a time clock you can break](https://garrette27.github.io/clock/):
two systems go through the same bad day, and one rule is written in six languages that all have to
agree. TypeScript, no framework, no packages in the page, no trackers.

## Run it

You need Node 24 or newer, and Python 3 for the small web server.

```sh
npm install      # only the type checker
npm run build    # writes the site to dist/
npm test         # the rule, the clock and the finished pages
npm start        # builds, then serves http://localhost:8000
```

These need more tools. GitHub runs them too.

```sh
npm run languages   # Python, PHP, Java and C# against the same examples
sh print.sh         # Chrome prints the CV as a PDF and the picture for shared links
npm run links       # is every outside link still there?
```

Every build empties `dist/`, so on your own machine the PDF link works only after `sh print.sh`.

## Change it

| To change | Open |
| --- | --- |
| Anything the CV says about me | `site/facts.ts`, once, for the page and the PDF |
| The words and order of the pages | `site/pages.ts` |
| The look | `site/style.css` |
| What the clock can do wrong | `site/clock.ts` |
| The time card rule | `rule/examples.txt` first, then every program in `rule/` until they agree |

Push to `main` and it is live in a few minutes, but only if every check passes.

Found a wrong answer? Add that day to `rule/examples.txt` with the right answer. Every program that
gets it wrong fails until it is fixed, and from then on none of them can get it wrong again.

## Move it

The site is the folder `dist/`: plain files with relative links. Copy it to any web host. Then
change `SITE` in `site/facts.ts` to the new address.

## Good to know

- To publish a copy from your own GitHub, first set Settings > Pages > Source to "GitHub Actions".
- After 60 days without a push GitHub switches off the weekly link check. Publishing is in its own
  file, so it keeps working.
- There is no licence file, so please ask before you reuse the code. The fonts are Archivo and
  Handjet, cut down to the characters used here, and their licences are in `site/fonts/`.
- I work with an AI coding agent. The examples and the tests decide what is right.
