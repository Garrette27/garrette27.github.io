# garrette27.github.io

The CV of Garrette Jayson Encomienda, on one page: https://garrette27.github.io

It also holds one of the projects on that page, [a time clock you can break](https://garrette27.github.io/clock/):
two systems go through the same bad day, and one rule is written in six languages that all have to
agree. And [a blog](https://garrette27.github.io/blog/) that is [meant to last a hundred years](HUNDRED-YEARS.md).

It is written in TypeScript, which the build turns into plain HTML, CSS and a little JavaScript. There
is no framework, no package in the page and no tracker. The rules for working on it are in [AGENTS.md](AGENTS.md).

## Write a post

1. Make a file in `blog/` named with the day and a few words, like `2027-03-14-what-i-learned.md`. The
   words become the address, so choose ones you can keep.
2. Write. The first line is the title and the first paragraph is the summary in the list.

   ```md
   # What I learned

   One paragraph that says what this is about.

   ## A heading

   - **bold**, *italic*, `code` and [a link](https://example.com)
   - [another post](2027-01-02-a-page-meant-to-last.md)

   ![A red door, half open](pictures/red-door.jpg)
   ```

3. Look at it with `npm start`, at http://localhost:4321/blog/.
4. Commit and push. It is live in a few minutes.

You can also do all of this on github.com, from a phone: open `blog/`, then Add file > Create new file.

There are no drafts. A post is public as soon as it is pushed, and git remembers every version of it.

Photos from a phone carry hidden notes, often with the place. Remove them first, or the build stops:
`magick photo.jpg -auto-orient -resize "1600x1600>" -strip blog/pictures/photo.jpg`

To change a post, edit the file, but keep its name. To take one down, replace its text with a sentence
that says so, so that links to it still lead somewhere.

## Run it

You need Node 24 or newer, and Python 3 for the small web server.

```sh
nvm use          # picks the right Node, if you have nvm. An older one cannot build this
npm install      # only the type checker
npm start        # http://localhost:4321, built again every time you save a file. Stop it with Ctrl+C
npm run build    # writes the site to dist/ once
npm test         # the rule, the clock, the blog and the finished pages
```

These need more tools. GitHub runs them too.

```sh
npm run languages   # Python, PHP, Java and C# against the same examples
npm run pdf         # Chrome prints the CV as a PDF and the picture for shared links
npm run links       # is every outside link still there?
npm run kept        # is every address that is live now still in dist/? Run npm run pdf first
```

Every build empties `dist/`, so on your own machine the PDF link works only after `npm run pdf`.

## The CV as a file

The first page has a Download PDF link: one A4 page, with text that software can read. GitHub prints
it again on every push, so it always says what the page says. Printing the page from a browser gives
the same sheet.

## Change it

| To change | Open |
| --- | --- |
| Anything the CV says about me | `site/facts.ts`, once, for the page and the PDF |
| A blog post | its file in `blog/` |
| The words and order of the other pages | `site/pages.ts` |
| What a post can contain | `site/markdown.ts` |
| The look | `site/style.css` |
| What the clock can do wrong | `site/clock.ts` |
| The time card rule | `rule/examples.txt` first, then every program in `rule/` until they agree |

Push to `main` and it is live in about a minute, but only if every check passes. A browser that has
just seen the page may show the old one for up to 10 minutes. Reload with Ctrl+Shift+R.

**From a phone or someone else's computer:** open `site/facts.ts` on github.com, press the pencil,
change the words and commit to `main`. The same checks run, and the PDF is printed again.

**Something is wrong on the live page:**

1. If the last change did it, take that change back first: `git revert HEAD`, then push.
2. If it was always wrong, write a test that fails because of it. See it fail.
3. Make the smallest change that makes it pass, run `npm run pdf` and `npm test`, then push.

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
