/**
 * Everything the site says about Garrette. The home page and the CV are both printed from this
 * file, so to change either one, change it here and nowhere else.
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
    what: 'Team Ridemax Philippines imports and distributes car accessories. Staff build the pages of its website from blocks, preview them and publish them by themselves. They can also go back to an earlier version.',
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

/**
 * Earlier projects. `demo` is only for those that still run: see links.ts.
 * `siteOnly` keeps a project off the CV, which has to fit one page.
 */
export const projects = [
  { name: 'Telehealth video calls', what: 'Doctor and patient meet by video. An AI writes the summary afterwards.', tools: 'Next.js, LiveKit, Firebase', demo: 'https://livekit-frontend-tau.vercel.app' },
  { name: 'Coding practice platform', what: 'Short exercises that run your code and check the answer.', tools: 'Next.js, Supabase, Judge0', code: 'https://github.com/Garrette27/stack.dev' },
  { name: 'Car inventory', what: 'A React front end on a Java API with sign-in.', tools: 'React, Java, Spring Boot', code: 'https://github.com/Garrette27/CarProject', demo: 'https://comforting-truffle-0c5b64.netlify.app' },
  { name: 'Expense tracker', what: 'Spending on a calendar, tested with RSpec.', tools: 'React, Ruby on Rails, MySQL' },
  { name: 'Blog', what: 'Sign in, write, edit, delete.', tools: 'React, Express, MongoDB', demo: 'https://full-stack-blog-app-ten.vercel.app', siteOnly: true },
  { name: 'Blog with Redux', what: 'The same, with pictures and page numbers.', tools: 'React, Redux, Supabase', code: 'https://github.com/Garrette27/fullstack-blog-redux', siteOnly: true },
  { name: 'Blog for phones', what: 'The same, as an app.', tools: 'Flutter, Riverpod, Supabase', code: 'https://github.com/Garrette27/blog-app-flutter' },
  { name: 'World cities', what: 'Built by following a book, to learn both frameworks.', tools: 'Angular, ASP.NET Core', code: 'https://github.com/Garrette27/worldcities-app' },
]

export const skills = [
  { where: 'At work', what: 'TypeScript, React, Next.js, Python, Django, SQL (PostgreSQL, MySQL), Docker, AWS, GitHub Actions, Git, AI coding agents' },
  { where: 'In projects', what: 'Node.js, Express, PHP, Java, Spring Boot, C#, ASP.NET Core, Angular, Ruby on Rails, Dart, Flutter, MongoDB, Firebase, Supabase' },
]

/** Every framework above. The page counts them, and says that the oldest (Ruby on Rails) is from 2004. */
export const frameworks = ['React', 'Next.js', 'Django', 'Express', 'Spring Boot', 'ASP.NET Core', 'Angular', 'Ruby on Rails', 'Flutter']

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

/** The two racks beside the clock. `source` is where the dates can be checked. */
export const stillIn = [
  { name: 'SQL', since: 'May 1974', note: 'How I ask a database a question, whatever sits on top of it.', source: 'https://dblp.uni-trier.de/rec/conf/sigmod/ChamberlinB74.html' },
  { name: 'TCP', since: 'May 1974', note: 'Keep sending until the other side says it arrived.', source: 'https://www.cs.princeton.edu/courses/archive/fall08/cos561/papers/cerf74.pdf' },
  { name: 'The Labor Code of the Philippines', since: 'May 1974', note: 'Hours of work, overtime and rest days.', source: 'https://lawphil.net/statutes/presdecs/pd1974/pd_442_1974.html' },
]
export const timedOut = [
  { name: 'Silverlight', from: 'Sep 2007', to: 'Oct 2021', source: 'https://support.microsoft.com/en-us/kb/4513807' },
  { name: 'AngularJS', from: 'Oct 2010', to: 'Dec 2021', source: 'https://blog.angular.io/discontinued-long-term-support-for-angularjs-cc066b82e65a' },
  { name: 'Create React App', from: 'Jul 2016', to: 'Feb 2025', source: 'https://react.dev/blog/2025/02/14/sunsetting-create-react-app' },
]
