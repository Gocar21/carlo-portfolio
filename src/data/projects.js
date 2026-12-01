/**
 * Featured projects. The order here is the order on the site: the first one is
 * featured first (currently the thesis project).
 *
 * - `status`: short tag shown on the card ('Desktop App', 'Proposal', ...)
 * - `isProposal`: true marks it clearly as a proposal/concept, not a finished app
 * - `links.live` / `links.code`: leave '' until you have real URLs
 * - `hasCode`: false hides the "View Code" button entirely
 * - `accent`: the project's color (its illustration, card glow and the section tint while it's on stage)
 * - `image`: import a screenshot from src/assets and assign it here, e.g.
 *     import cafeShot from '../assets/carlo-cafe.png'   ->   image: cafeShot
 *   While empty, an illustrated preview (`cover`) is shown instead.
 */
export const projects = [
  {
    id: 'ar-library',
    title: 'AR & AI Library System',
    fullTitle: 'AR-Based and AI-Assisted Library Resource Management System',
    subtitle: 'Library Resource Management',
    status: 'Thesis Project',
    isProposal: true,
    description:
      "The thesis project I'm part of: a library resource management system that aims to improve how library resources are found and managed through artificial intelligence and augmented reality.",
    featuresLabel: 'Proposed features',
    features: [
      'AI-powered book search assistant',
      'Book recommendations',
      'AR-based shelf navigation',
      'Book availability tracking',
      'Library analytics dashboard',
    ],
    tech: ['Mobile Development', 'AI', 'Augmented Reality', 'Database Management'],
    links: { live: '', code: '' },
    hasCode: false,
    image: null,
    cover: 'library',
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
    image: null,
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
    image: null,
    cover: 'marin',
    accent: '#4ade80',
    bug: 'projects', // a hidden Bug Hunt bug lives on this card
  },
]
