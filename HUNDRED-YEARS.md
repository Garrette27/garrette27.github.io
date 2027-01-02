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
| The address `garrette27.github.io` goes with it | The same | Put the copy at another free address, and say so wherever you are listed. See below |
| The account is lost | You cannot sign in | Publish again from a copy on another computer |
| Node or TypeScript changes | The build fails | The site stays up as it is. Fix the build when there is time |
| The type checker is no longer made | `npm install` fails | Leave it out. The build does not use it |
| A page I link to disappears | The weekly check sends an email | Link to a saved copy of it, or take the link out |
| A computer breaks | | Copies are on GitHub and on every computer that has this folder |

## Nothing here costs money, on purpose

A bill is one more thing that can end a site: the card expires, the email goes to an old address, the
owner dies. So there is no paid domain. A domain is rented by the year, and when nobody pays, a
stranger can take it, with every link that points to it.

The price of that choice is that `garrette27.github.io` belongs to GitHub. If GitHub ends, the address
ends, and nobody can prevent it. What can be done for free is to make sure that the words are found
without it:

1. **Several copies in different hands.** GitHub has one, every computer with a clone has one, and the
   yearly disk is another. They are complete: the words, the code and the whole history.
2. **Public archives.** Libraries whose work is to keep things: the [Internet Archive](https://web.archive.org/save)
   for the pages and [Software Heritage](https://archive.softwareheritage.org/save/) for the code. Someone with
   a dead link can look it up there by its old address. What they have saved is hard to take back.
3. **A number that outlives an address.** [Zenodo](https://zenodo.org), run by CERN, gives a saved copy
   a DOI, the number that scientific papers use. It promises to keep things for as long as CERN
   exists, which is planned for at least the next 20 years.
4. **Links that do not name the host.** Inside the site every link is relative, so a copy works
   anywhere, from another host to a USB stick.
5. **Paper.** A post prints cleanly. Good paper in a dry place needs no account.

## Once a year, about half an hour

Do it in January.

- [ ] Open the site on a phone and a computer. Read one old post.
- [ ] Copy the whole repository to a disk that is not in this house: `git clone --mirror https://github.com/Garrette27/garrette27.github.io`
- [ ] On that copy, check that it can be read: `git fsck`
- [ ] Update the version of Node in `.nvmrc`, build, and run every check in AGENTS.md.
- [ ] Open every demo on the CV. Take out the ones that are gone.
- [ ] If the public archives are in use, save the site there again.
- [ ] Print the posts of the year.
- [ ] Write one post, even a short one. Then the year has a card in the rack.

## When I can no longer do it

Someone else needs to know that this exists, and how to get in. GitHub lets you name a successor for
your public repositories: Settings > Account > Successor settings. Tell that person, and show them this
file.

To keep the site as it is, they only have to leave it alone. To move it, they need the folder `dist/`
and nothing else.
