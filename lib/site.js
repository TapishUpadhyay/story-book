export const site = {
  name: 'Story Book',
  description:
    'Turn any book into a manga. Pick a classic, search the Internet Archive or upload a PDF, then read it on screen or download it as a PDF.',
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || '',
  phone: process.env.NEXT_PUBLIC_CONTACT_PHONE || '',
};

export const STYLES = [
  'Shonen (bold action lines)',
  'Shojo (soft and expressive)',
  'Seinen (gritty and realistic)',
  'Ink wash (sumi-e inspired)',
  'Chibi comedy',
];

export const LANGUAGES = ['English', 'Hindi', 'Japanese', 'Spanish', 'French', 'German'];
