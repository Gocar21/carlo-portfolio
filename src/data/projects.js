import libraryShot from '../assets/projects/library-system.webp'
import cafeShot from '../assets/projects/carlo-cafe.webp'
import marinShot from '../assets/projects/marin.webp'
import coolfixShot from '../assets/projects/coolfix.webp'
import hapagShot from '../assets/projects/hapag.webp'

/**
 * Projects. The order here is the order on the site: the first one is
 * featured first (currently the thesis project).
 *
 * - `featured`: true puts the project on the main stage (pinned showcase on desktop,
 *   card deck on phones). The rest are listed under "More projects" right after it,
 *   so the strongest work comes first and the list stays short.
 * - `highlights`: up to 4 at-a-glance numbers ({ value, label }) shown as tiles
 *
 * - `status`: short tag shown on the card ('Desktop App', 'Proposal', ...)
 * - `isProposal`: true marks it clearly as a proposal/concept, not a finished app
 * - `links.live` / `links.code`: leave '' until you have real URLs
 * - `hasCode`: false hides the "View Code" button entirely
 * - `accent`: the project's color (card glow, borders and the section tint while it's on stage)
 * - `image`: a screenshot imported from src/assets/projects (1600 × 1000 works well),
 *   with `imageCaption` saying what it shows. Without one, an illustrated preview
 *   (`cover`) is shown instead.
 */
export const projects = [
  {
    id: 'library-system',
    title: 'BU Polangui Library System',
    fullTitle: 'Library Resource Management System for Bicol University Polangui',
    subtitle: 'Library Resource Management System',
    status: 'Thesis Project',
    isProposal: false,
    description:
      "The thesis project I'm part of: a live web system the BU Polangui library staff use to manage the book catalog, check whether each degree program has enough books for its students and curriculum, and turn the results into accreditation reports.",
    features: [
      'Book catalog: browse, search, filter, add and edit books per program and topic',
      'Excel import for whole book lists at once',
      'AI Smart Scan: a photo of a book cover fills in the book form',
      'Collection analysis: enrollment vs. books per program and subject',
      'Narrative reports for accreditation, exported to PDF, Word and Excel',
      'Library Assistant chatbot that answers questions about the collection',
      'Staff change requests that the main librarian approves',
      'Role-based access and a permanent activity log',
    ],
    tech: ['PHP', 'JavaScript', 'Bootstrap', 'Firebase', 'Cloud Firestore', 'Google Gemini', 'Vercel'],
    links: { live: 'https://bu-pol-library-resource-management.vercel.app', code: '' },
    hasCode: false,
    featured: true,
    highlights: [
      { value: '3', label: 'Report formats: PDF, Word, Excel' },
      { value: 'AI', label: 'Cover scan and library chatbot' },
    ],
    image: libraryShot,
    imageCaption: 'Live site · sign-in page',
    cover: 'library',
    accent: '#4cb5d6',
  },
  {
    id: 'coolfix',
    title: 'CoolFix',
    fullTitle: 'CoolFix: Repair Business Manager with a Customer Portal',
    subtitle: 'Repair Business Manager',
    status: 'Web App',
    isProposal: false,
    description:
      'A calendar-centered system for a one-person aircon, refrigerator and water pump repair business: jobs, customers and money in one place, plus a portal where customers book a visit, follow it and pay.',
    features: [
      'Calendar with month, week, day and agenda views; drag a booking to reschedule, with Undo',
      'Overlap checks that count travel time, rest days and emergency slots',
      'Daily schedule with Google Maps directions for the whole route',
      'Linked customers, equipment, service requests and job orders',
      'Quotations, invoices, payments (Cash, GCash, Maya), expenses and reports',
      'Customer portal: sign up with a cellphone number, book free times, track the visit, message the technician',
      'Phone alerts (Web Push) and home-screen install for the app and the portal',
      'Sign-in limits against password guessing and prank bookings',
    ],
    tech: ['PHP', 'JavaScript', 'HTML', 'CSS', 'MySQL', 'PostgreSQL', 'Vercel', 'Web Push'],
    links: { live: 'https://coolfix-app.vercel.app', code: 'https://github.com/Gocar21/coolfix' },
    hasCode: true,
    featured: true,
    highlights: [
      { value: '2', label: 'Apps: technician + customer portal' },
      { value: '4', label: 'Calendar views' },
      { value: '24', label: 'Database tables' },
    ],
    image: coolfixShot,
    imageCaption: 'Screenshot · dashboard with sample data',
    cover: 'pos',
    accent: '#22d3ee',
  },
  {
    id: 'hapag',
    title: 'Hapag',
    fullTitle: 'Hapag: Weekly Filipino Meal Planner in Pesos',
    subtitle: 'Budget Meal Planner',
    status: 'Web App',
    isProposal: false,
    description:
      'Type your weekly food budget, how many are eating and where you shop. Hapag plans seven days of Filipino dishes that fit the budget and makes a shopping list priced for your store.',
    features: [
      'Plans breakfast, lunch and dinner for the week within the budget',
      'Lock dishes to keep, swap one for a cheaper dish, or shuffle the rest',
      'Shopping list priced per store, or split between two stores',
      'Tipid tips: store comparison with fare, cheaper swaps, leftovers to use',
      '"My prices" replace the estimates everywhere',
      '"What can I cook?" from what is already in the kitchen',
      'Excel and Word downloads built in the browser, with no libraries',
      'Text sizes, four themes, keyboard and screen-reader support, works offline',
    ],
    tech: ['JavaScript', 'HTML', 'CSS', 'Service Worker', 'Google Sign-In', 'Vercel'],
    links: { live: 'https://hapag-psi.vercel.app', code: 'https://github.com/Gocar21/hapag' },
    hasCode: true,
    featured: true,
    highlights: [
      { value: '52', label: 'Dishes to plan from' },
      { value: '8', label: 'Stores priced' },
      { value: '0', label: 'Frameworks or build steps' },
    ],
    image: hapagShot,
    imageCaption: 'Screenshot · weekly meal plan',
    cover: 'marin',
    accent: '#a78bfa',
  },
  {
    id: 'carlo-cafe',
    title: 'Carlo Cafe',
    subtitle: 'Point of Sale System',
    status: 'Desktop App',
    isProposal: false,
    description:
      'A desktop-based Point of Sale application designed to manage sales transactions, inventory, sales history, and demand predictions.',
    features: [
      'POS terminal',
      'Product inventory management',
      'Sales history',
      'Demand prediction',
      'Tax calculation',
      'Dashboard analytics',
    ],
    tech: ['Python', 'CustomTkinter', 'JSON'],
    links: { live: '', code: '' },
    hasCode: true,
    featured: true,
    image: cafeShot,
    imageCaption: 'Screenshot · register screen',
    cover: 'pos',
    accent: '#f5a33b',
  },
  {
    id: 'bac-tracking',
    title: 'BAC Procurement Tracker',
    fullTitle: 'BAC Procurement Tracking and Communication System',
    subtitle: 'Tracking & Communication System',
    status: 'Proposal',
    isProposal: true,
    description:
      'A proposed system designed to improve communication and tracking between the Bids and Awards Committee and the Administrative Office.',
    featuresLabel: 'Proposed features',
    features: [
      'Procurement status monitoring',
      'Deadline reminders',
      'Communication tracking',
      'Bidding schedule monitoring',
      'Procurement history',
    ],
    tech: [], // Add the stack once it is decided
    links: { live: '', code: '' },
    hasCode: false,
    image: null,
    cover: 'bac',
    accent: '#2dd4bf',
  },
  {
    id: 'marin',
    title: 'M.A.R.I.N',
    subtitle: 'Store Selection Web App',
    status: 'Web Project',
    isProposal: false,
    description:
      'A web-based project with a store-selection interface, focusing on a simple and user-friendly experience.',
    features: ['Store-selection interface', 'Simple, user-friendly layout'],
    tech: ['HTML', 'CSS', 'JavaScript'],
    links: { live: '', code: '' },
    hasCode: true,
    image: marinShot,
    imageCaption: 'Screenshot · store selection page',
    cover: 'marin',
    accent: '#4ade80',
    bug: 'projects', // a hidden Bug Hunt bug lives on this card
  },
]

export const featuredProjects = projects.filter((p) => p.featured)
export const moreProjects = projects.filter((p) => !p.featured)

/**
 * Where a project is, as connected steps: Planned → Built → Live.
 * Returns the index of the current step.
 */
export const STAGES = ['Planned', 'Built', 'Live']
export function projectStage(project) {
  if (project.isProposal) return 0
  return project.links.live ? 2 : 1
}

/** Caption under a project's preview: what the screenshot shows, or what kind of illustration it is. */
export function previewCaption(project) {
  if (project.image) return project.imageCaption ?? 'Screenshot'
  return project.isProposal ? 'Concept illustration · proposal stage' : 'Illustrated preview · screenshot coming soon'
}
