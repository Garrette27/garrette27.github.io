# Rules for working on this site

For people and for coding agents. Two things come before everything else: what is published stays
readable, and its address stays the same.

## Design, after "A Philosophy of Software Design" by John Ousterhout

1. Complexity comes in small steps. Keep each one out.
2. Working code is not enough. Spend some of the time on the design.
3. Deep modules: much behind a small interface. Prefer a few deep ones to many shallow ones.
4. Each design decision lives in one module. If two modules know it, move it.
5. Somewhat general interfaces, but nothing for needs nobody has yet.
6. Every layer adds something. No function that only passes things on.
7. A simple interface matters more than simple insides. Few settings.
8. Design errors away. Where that is not possible, stop and say which file and line.
9. Think of two designs before building one.
10. Write the interface comment first. Comments say why, and what the code cannot show.
11. Exact names. The same thing always has the same name.
12. Follow the patterns that are here. Write a new pattern down in this file.
13. Code should be obvious to someone who has never seen it.

## Facts and data

- Every fact has one home: `site/facts.ts` for the CV, one text file for each post. Work out the rest.
  Never ask for something that can be worked out, and never store it.
- The address of a page is its identity. It never changes and is never used again for something else.
- No database, no login and no server. Anything that needs one belongs on another site.
- Nothing in the finished pages comes from another company, and everything can be read without JavaScript.
- Nothing that has to be paid for, now or later. What stops working when a bill is missed does not last.
- No new package without a strong reason. Today there are two, both only for checking types.

## Pictures

- Use the original, in the shape it was made for. Never crop, pad or stretch it. Another shape is
  another picture.
- Every picture has a description in words.
- Camera notes are removed first. The build refuses a photo that still has them.

## Private things

- No phone number, age or home address.
- Employers are named. Colleagues, clients' data, internal numbers, addresses of systems and security
  matters are not.

## Before a change goes live

- Nothing unused goes in: every function is called by the site, not only by its test.
- Tests check what the code does, not how its text reads.
- All of these pass: `npm run types`, `npm run pdf`, `npm test`, `npm run languages`,
  `npm run kept`. For a change to the look, open it in a real browser too: wide, narrow, dark and printed.
- Commit to `main` with a message that says what changed, without AI credit lines. Then push. Never
  force a push.
- After the push, open the live page. Done means seen working there.
