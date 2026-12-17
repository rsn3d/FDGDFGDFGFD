/**
 * SITE SETTINGS — edit this file to change your contact details.
 * ---------------------------------------------------------------
 * Anything that still contains square brackets, like "[YOUR EMAIL]", is treated
 * as a placeholder: the text is shown on the page, and clicking its button shows
 * a small reminder instead of opening a broken link.
 *
 * email      -> plain address, e.g. "hello@raushan.in"
 * instagram  -> full profile URL, e.g. "https://instagram.com/yourname"
 * linkedin   -> full profile URL, e.g. "https://www.linkedin.com/in/yourname"
 * resume     -> path inside /public (default: public/assets/resume/Raushan-Chaudhary-Resume.pdf)
 */
export const site = {
  firstName: 'RAUSHAN',
  lastName: 'CHAUDHARY',
  fullName: 'Raushan Chaudhary',
  role: 'MULTIMEDIA DESIGNER & VIDEO EDITOR',
  tagline: 'Create. Cut. Captivate.',

  email: '[YOUR EMAIL]',
  instagram: '[YOUR INSTAGRAM]',
  linkedin: '[YOUR LINKEDIN]',
  location: 'India',

  resume: 'assets/resume/Raushan-Chaudhary-Resume.pdf',

  copyrightYear: 2026,
}

export const isPlaceholder = (value) => !value || /[\[\]]/.test(value)

export const nav = [
  { id: 'about', label: 'About' },
  { id: 'work', label: 'Work' },
  { id: 'showreel', label: 'Showreel' },
  { id: 'skills', label: 'Skills' },
  { id: 'software', label: 'Software' },
  { id: 'contact', label: 'Contact' },
]
