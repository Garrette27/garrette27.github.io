/**
 * Everything the CV says about Garrette. The page and its PDF are both printed from this file, so
 * change it here and nowhere else.
 */
import type { Trouble } from './clock.ts'

/** Where the site lives. Moving to another address starts by changing this line. */
export const SITE = 'https://garrette27.github.io/'
export const SOURCE = 'https://github.com/Garrette27/garrette27.github.io'

export const person = {
  name: 'Garrette Jayson Encomienda',
  position: 'Junior software engineer',
  place: 'Quezon City, Philippines',
  email: 'gjencomienda@gmail.com',
  github: 'https://github.com/Garrette27',
}

/** `to` is null for the job that has not ended. `clients` are the companies the support work was for. */
export const jobs = [
  {
    where: 'Team Ridemax', title: 'Software development', clients: null, from: '2026', to: null,
    did: [], // told project by project in `work`
  },
  {
    where: 'Quantrics', title: 'Technical support specialist', clients: 'Bell Canada, Virgin Mobile and Lucky Mobile', from: 'Jul 2021', to: 'Oct 2024',
    did: [
      'Found the cause of technical faults by working through them step by step, from symptoms to source.',
      'Wrote down fixes and troubleshooting steps for the team’s knowledge base.',
    ],
  },
  {
    where: 'Alorica', title: 'Chat and customer support', clients: 'Amazon', from: 'Jul 2020', to: 'Nov 2020',
    did: ['Resolved account and order problems by chat.'],
  },
  {
    where: 'VXI', title: 'Technical support representative', clients: 'PayPal and Xoom', from: 'Feb 2019', to: 'Feb 2020',
    did: ['Handled account and transaction problems on a payments platform, where accuracy and security come first.'],
  },
]

export const education = [
  { where: 'AMA Computer College, Quezon City', what: 'BS Computer Science', when: 'graduating' },
  { where: 'National University, Manila', what: 'BS Electrical Engineering', when: '2014 – 2019' },
]

/** What Garrette has worked on at Team Ridemax. */
export const work = [
  {
    name: 'The company website and its editor',
    link: 'https://teamridemaxphilippines.com',
    what: 'Staff build the pages from blocks, preview them and publish them by themselves. They can also go back to an earlier version.',
    did: [
      'Started it in April 2026. Most of the code is my work, done with AI coding agents.',
      'A contact message sent twice is saved once. A product picked for a page can’t be deleted until it is taken off that page.',
      'I run more than 450 unit tests before a change goes live, and tests in a real browser when it changes how a page looks.',
    ],
    tools: 'Next.js, React, TypeScript, PostgreSQL, Playwright, GitHub Actions',
  },
  {
    name: 'Time clocks that report to HR',
    what: 'The link between the company’s time clocks and its HR system. HR uses it.',
    did: [
      'Took over the first version and rebuilt it.',
      'A punch that comes twice is stored once. When one comes late, the day is worked out again until HR has settled it.',
      'Added more than 1,400 automated tests to the HR system, about 300 of them for clocks and punches.',
    ],
    tools: 'Python, Django, Celery, RabbitMQ, MySQL, Docker',
  },
  {
    name: 'An order tool on AWS',
    what: 'An internal tool for handling orders. A teammate builds it, and it runs on AWS for testing.',
    did: [
      'Set up its path to AWS: automatic checks, container images, servers and a written guide.',
      'Added bulk printing of shipping labels.',
    ],
    tools: 'AWS (EC2, RDS, S3, CloudFront), Docker, GitHub Actions',
  },
  {
    name: 'The next HR system',
    what: 'A teammate leads the new version. I contribute fixes.',
    did: [],
    tools: 'Next.js, Django, PostgreSQL',
  },
]

/** `demo` is only for projects that still run: see links.ts. Each one has a demo, its code, or neither. */
export const projects: { name: string; what: string; tools: string; demo?: string; code?: string }[] = [
  { name: 'Time clock', what: 'Break it, and see which way of counting hours survives. One rule in six languages.', tools: 'TypeScript, SQL, Java, C#, Python, PHP', demo: `${SITE}clock/`, code: `${SOURCE}/tree/main/rule` },
  { name: 'This site', what: 'One page, a blog in plain text, and a PDF it prints of itself. Every change is tested before it goes live.', tools: 'TypeScript, GitHub Actions', code: SOURCE },
  { name: 'Telehealth video calls', what: 'Doctor and patient meet by video. An AI writes the summary.', tools: 'Next.js, LiveKit, Firebase', demo: 'https://livekit-frontend-tau.vercel.app' },
  { name: 'Coding practice platform', what: 'Short exercises that run your code and check the answer.', tools: 'Next.js, Supabase, Judge0', code: 'https://github.com/Garrette27/stack.dev' },
  { name: 'Car inventory', what: 'A React front end on a Java API with sign-in.', tools: 'React, Java, Spring Boot', demo: 'https://comforting-truffle-0c5b64.netlify.app', code: 'https://github.com/Garrette27/CarProject' },
  { name: 'Blog', what: 'Sign in, write, edit, delete.', tools: 'React, Express, MongoDB', demo: 'https://full-stack-blog-app-ten.vercel.app' },
  { name: 'Blog with Redux', what: 'The same, with pictures and page numbers.', tools: 'React, Redux, Supabase', code: 'https://github.com/Garrette27/fullstack-blog-redux' },
  { name: 'Blog for phones', what: 'The same, as an app.', tools: 'Flutter, Riverpod, Supabase', code: 'https://github.com/Garrette27/blog-app-flutter' },
  { name: 'World cities', what: 'Built by following a book, to learn both frameworks.', tools: 'Angular, ASP.NET Core', code: 'https://github.com/Garrette27/worldcities-app' },
  { name: 'Expense tracker', what: 'Spending on a calendar, tested with RSpec.', tools: 'React, Ruby on Rails, MySQL' },
]

export const skills = [
  { where: 'At work', what: 'TypeScript, React, Next.js, Python, Django, SQL (PostgreSQL, MySQL), Docker, AWS, GitHub Actions, Git, AI coding agents' },
  { where: 'In projects', what: 'Node.js, Express, PHP, Java, Spring Boot, C#, ASP.NET Core, Angular, Ruby on Rails, Dart, Flutter, MongoDB, Firebase, Supabase' },
]

/** What each trouble on the time clock teaches, its name in the textbooks, and where it is used at work. */
export const lessons: { trouble: Trouble; happens: string; rule: string; term: string; atWork: string }[] = [
  {
    trouble: 'offline', happens: 'No internet, 11:30 to 13:30',
    rule: 'Keep it until the other side says it arrived.', term: 'at-least-once delivery',
    atWork: 'The HR system says “received” only after it has saved the punches it can read. If saving fails, the clock sends them again.',
  },
  {
    trouble: 'twice', happens: 'Every punch is sent twice',
    rule: 'Doing it twice changes nothing.', term: 'idempotence',
    atWork: 'A punch that is already stored changes nothing, even if someone has corrected that day since.',
  },
  {
    trouble: 'swapped', happens: 'Punches arrive out of order',
    rule: 'Go by when it happened, not by when it arrived.', term: 'event time',
    atWork: 'Punches can come late. Until HR has settled the day, it is worked out again.',
  },
  {
    trouble: 'forgot', happens: 'Ana forgets to time out',
    rule: 'Say what is missing. Never guess.', term: 'null is not zero',
    atWork: 'A day with one time-in and nothing after it goes on a list for HR to settle.',
  },
  {
    trouble: 'wiped', happens: 'The saved total is wiped',
    rule: 'Keep the facts. Work out the rest.', term: 'derived state',
    atWork: 'Punches are kept separately from the working days, so a lost day can be worked out again from them.',
  },
]
