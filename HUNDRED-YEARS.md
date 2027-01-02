# The plan for a hundred years

From 2027 to 2126. No program lives that long without care, so the plan is not to build one that does.
It is to keep the words in a form that any program can read, and to make each thing around them easy
to replace.

## What has to last, most important first

1. **The words.** `blog/*.md` are text files, and `blog/pictures/` holds their pictures. They need
   nothing else. If only one folder can be saved, save this one.
2. **The addresses.** People save links. `npm run kept` stops a publish that would lose one.
3. **The finished pages.** `dist/` is plain HTML that any web server can show, and a browser can open
   the pages without one.
4. **The tools that build it.** Useful, and replaceable. If they die, write new ones: the rules for a
   post are at the top of `site/blog.ts` and `site/markdown.ts`.

## What will go wrong, and what to do

| What | How you notice | What to do |
| --- | --- | --- |
| GitHub stops hosting for free, or closes | The site is gone, or an email says so | Copy `dist/` to another host. README.md, "Move it" |
| The address `garrette27.github.io` goes with it | The same | Only a domain of your own can prevent this. See below |
| The account is lost | You cannot sign in | Publish again from a copy on another computer |
| Node or TypeScript changes | The build fails | The site stays up as it is. Fix the build when there is time |
| The type checker is no longer made | `npm install` fails | Leave it out. The build does not use it |
| A page I link to disappears | The weekly check sends an email | Link to a saved copy of it, or take the link out |
| A computer breaks | | Copies are on GitHub and on every computer that has this folder |

## The address is the weakest part

`garrette27.github.io` belongs to GitHub. A domain of your own can move to any host and take every
address with it, for about 11 US dollars a year. It has to be renewed every year, or someone else can
take it. The earlier it starts, the fewer links change.

## Once a year, about half an hour

Do it in January.

- [ ] Open the site on a phone and a computer. Read one old post.
- [ ] Copy the whole repository to a disk that is not in this house: `git clone --mirror https://github.com/Garrette27/garrette27.github.io`
- [ ] On that copy, check that it can be read: `git fsck`
- [ ] Update the version of Node in `.nvmrc`, build, and run every check in AGENTS.md.
- [ ] Open every demo on the CV. Take out the ones that are gone.
- [ ] If there is a domain, check that it is paid and who gets the emails about it.
- [ ] Write one post, even a short one. Then the year has a card in the rack.

## When I can no longer do it

Someone else needs to know that this exists, and how to get in. GitHub lets you name a successor for
your public repositories: Settings > Account > Successor settings. Tell that person, and show them this
file.

To keep the site as it is, they only have to leave it alone. To move it, they need the folder `dist/`
and nothing else.
