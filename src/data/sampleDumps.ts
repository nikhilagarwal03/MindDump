import type { BrainDump } from '../types/dump'

/**
 * Realistic mock entries seeded at startup, ordered newest first.
 * These simulate previously saved brain dumps and are never written
 * to storage — they exist only to populate the UI during the prototype phase.
 */
export const SAMPLE_DUMPS: BrainDump[] = [
  {
    id: 'sample-1',
    title: 'Project submission, Java practice and internship applications',
    summary:
      'Balancing a Thursday DSA deadline with daily Java practice and three pending internship portals.',
    excerpt:
      "Need to finish the DSA assignment before Thursday. Also keep forgetting to practice linked lists and trees every evening instead of putting it off.\n\nHave three internship portals to fill out — Flipkart, Razorpay, and one I bookmarked last week but can't find right now. Should probably sort out my resume PDF and submit at least two of them tonight.",
    savedAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(), // 3 hours ago
    thoughtCount: 6,
    organizedThoughts: [
      'Finish DSA assignment before Thursday',
      'Practice linked lists and trees daily',
      'Fill out Flipkart and Razorpay internship portals',
      'Find the third bookmarked internship portal',
      'Update resume PDF tonight',
    ],
    kind: 'sample',
  },
  {
    id: 'sample-2',
    title: 'An idea for helping small businesses build an online presence',
    summary:
      'A simple one-page site builder for local shops with menu, hours, and Google Maps link.',
    excerpt:
      "Most small shops around here don't have any web presence at all, just a WhatsApp number on a board.\n\nWhat if there was a dead-simple way to get a clean one-page site up with their menu or services, contact info, and Google Maps pin? Could be a weekend project to test with the bakery down the street. Need to think about whether to charge a small setup fee or keep it free at first.",
    savedAt: new Date(Date.now() - 1000 * 60 * 60 * 27).toISOString(), // yesterday
    thoughtCount: 4,
    organizedThoughts: [
      'Build a simple one-page site generator for local shops',
      'Include menu, hours, contact info, and Google Maps pin',
      'Test the idea with the neighbourhood bakery',
    ],
    kind: 'sample',
  },
  {
    id: 'sample-3',
    title: 'Things I need to figure out this week',
    summary:
      'Bank call, train tickets for next month, gym renewal decision, and replying to Arjun.',
    excerpt:
      "Still haven't called the bank about the UPI limit issue. Mum asked me to check the train tickets for next month before the tatkal rush.\n\nGym membership renewal is due on Saturday and I'm not sure if I want to continue there or switch to running in the park. Also need to reply to Arjun about how we're splitting the frontend work for the group project.",
    savedAt: new Date(Date.now() - 1000 * 60 * 60 * 51).toISOString(), // 2 days ago
    thoughtCount: 5,
    organizedThoughts: [
      'Call the bank about the UPI limit issue',
      'Check train tickets for next month',
      'Decide whether to renew the gym membership',
      'Reply to Arjun about group project frontend split',
    ],
    kind: 'sample',
  },
  {
    id: 'sample-4',
    title: "Thoughts after today's hackathon meeting",
    summary:
      'Team agreed to narrow the scope to one working flow instead of building five half-baked screens.',
    excerpt:
      "Good call today with Riya and Kabir. We were trying to cram way too many features into a 24-hour build — auth, notifications, analytics, all of it.\n\nGlad we decided to cut half of it and just nail one end-to-end flow that actually works during the demo. I'll handle the API integration and Kabir will put together the pitch slides tomorrow evening.",
    savedAt: new Date(Date.now() - 1000 * 60 * 60 * 98).toISOString(), // 4 days ago
    thoughtCount: 4,
    organizedThoughts: [
      'Keep hackathon scope to one working end-to-end flow',
      'Handle API integration for the demo',
      'Coordinate pitch slides with Kabir tomorrow evening',
    ],
    kind: 'sample',
  },
  {
    id: 'sample-5',
    title: "A few things I don't want to forget",
    summary:
      'Picking up laptop charger from lab, renewing library book, and backing up semester notes.',
    excerpt:
      "Left my spare Type-C cable in the third-floor lab yesterday, need to grab it before the weekend.\n\nThe OS textbook from the library is due Monday — either renew it online or drop it off after the morning lecture. Also should back up my semester notes folder to Drive so I don't lose anything if my laptop acts up again.",
    savedAt: new Date(Date.now() - 1000 * 60 * 60 * 146).toISOString(), // 6 days ago
    organizedThoughts: [
      'Pick up spare Type-C cable from the third-floor lab',
      'Renew or return the OS textbook by Monday',
      'Back up semester notes folder to Drive',
    ],
    kind: 'sample',
  },
  {
    id: 'sample-6',
    title: 'Learning plan for the coming month',
    summary:
      'Focusing on TypeScript fundamentals, building two small projects, and reading one systems paper a week.',
    excerpt:
      "I keep jumping between tutorials without finishing anything. For the next four weeks I just want to stick to three things: get comfortable with TypeScript generics, ship two small real-world tools instead of toy clones, and read one engineering blog or paper every Sunday morning with coffee.",
    savedAt: new Date(Date.now() - 1000 * 60 * 60 * 218).toISOString(), // 9 days ago
    thoughtCount: 3,
    organizedThoughts: [
      'Practice TypeScript generics',
      'Ship two small real-world tools',
      'Read one engineering blog or systems paper on Sundays',
    ],
    kind: 'sample',
  },
]
