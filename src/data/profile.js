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
  photo: profilePhoto,

  // Small status shown in the hero. Change it, or set it to '' to hide it.
  status: 'Open to opportunities',

  focus: ['Software Development', 'Quality Assurance', 'Game & Beta Testing'],
}

/**
 * Contact details. Leave a value empty ('') until you have it.
 * Empty links are shown as "coming soon" instead of broken links.
 */
export const contact = {
  email: '', // e.g. 'yourname@gmail.com'
}

export const socials = [
  { id: 'github', label: 'GitHub', url: '' }, // e.g. 'https://github.com/your-username'
  { id: 'linkedin', label: 'LinkedIn', url: '' }, // e.g. 'https://www.linkedin.com/in/your-profile'
  { id: 'facebook', label: 'Facebook', url: '' }, // e.g. 'https://www.facebook.com/your-profile'
]
