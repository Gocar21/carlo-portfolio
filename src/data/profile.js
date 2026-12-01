/**
 * Personal information used across the site.
 * Edit the values below — components read everything from here.
 */

// To add your photo: put it in src/assets/ (e.g. profile.jpg), then
//   import profilePhoto from '../assets/profile.jpg'
// and delete the `const profilePhoto = null` line below.
const profilePhoto = null

export const profile = {
  name: 'Carlo V. Delos Santos',
  firstName: 'Carlo',
  initials: 'CV',
  role: 'Information Technology Student / Aspiring Software Developer',
  degree: 'Bachelor of Science in Information Technology',
  school: 'Bicol University Polangui',
  location: 'Bicol, Philippines',
  timeZone: 'Asia/Manila', // used for the live local-time clock
  // Approximate coordinates of your area, shown on the hero globe (kept rounded on purpose)
  coordinates: { lat: 13.3, lon: 123.5, label: 'Bicol, PH' },
  // With a photo, the hero shows your portrait inside the orbit (a dark background works best);
  // without one, it shows a globe pinned on your area.
  photo: profilePhoto,

  // Your CV/résumé: put the PDF in the public/ folder (e.g. public/carlo-delos-santos-cv.pdf) and set
  //   resume: '/carlo-delos-santos-cv.pdf'
  // A "Download CV" button then appears in the hero and the contact section. Leave '' to hide it.
  resume: '',

  // Small status shown in the hero. Change it, or set it to '' to hide it.
  status: 'Open to opportunities',

  focus: ['Software Development', 'Quality Assurance', 'Game & Beta Testing'],
}

/**
 * Contact details. Leave a value empty ('') until you have it.
 * Empty links are simply hidden on the site until you fill them in.
 */
export const contact = {
  email: '', // e.g. 'yourname@gmail.com'
}

export const socials = [
  { id: 'github', label: 'GitHub', url: 'https://github.com/Gocar21' },
  { id: 'linkedin', label: 'LinkedIn', url: '' }, // e.g. 'https://www.linkedin.com/in/your-profile'
  { id: 'facebook', label: 'Facebook', url: '' }, // e.g. 'https://www.facebook.com/your-profile'
]
