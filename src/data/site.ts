export const site = {
  name: 'Thomas Chin',
  url: 'https://www.thomaszchin.com',
  description:
    'Thomas Chin: an explorer, food connoisseur, and hobbyist who loves to code. Machine learning at Georgia Tech.',
  contacts: {
    email: 'mailto:thomas081904@gmail.com',
    github: 'https://github.com/thomaschin35',
    linkedin: 'https://www.linkedin.com/in/thomaschin35/',
    instagram: 'https://www.instagram.com/thomas_chin35/',
    resume: '/resume.pdf',
  },
  /** The "Right now" line on Hobbies (HTML). */
  now: '<b>Right now:</b> <i>Liebestraum</i> on piano, drums from scratch, and learning tennis',
} as const;

export const pages = [
  { href: '/', label: 'Home' },
  { href: '/projects', label: 'Projects' },
  { href: '/story', label: 'My story' },
  { href: '/hobbies', label: 'Hobbies' },
] as const;
