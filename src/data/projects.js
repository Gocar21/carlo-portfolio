import libraryShot from '../assets/projects/library-system.webp'
import cafeShot from '../assets/projects/carlo-cafe.webp'
import marinShot from '../assets/projects/marin.webp'

/**
 * Featured projects. The order here is the order on the site: the first one is
 * featured first (currently the thesis project).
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
    image: libraryShot,
    imageCaption: 'Live site · sign-in page',
    cover: 'library',
    accent: '#4cb5d6',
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

/** Caption under a project's preview: what the screenshot shows, or what kind of illustration it is. */
export function previewCaption(project) {
  if (project.image) return project.imageCaption ?? 'Screenshot'
  return project.isProposal ? 'Concept illustration · proposal stage' : 'Illustrated preview · screenshot coming soon'
}
