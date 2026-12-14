/**
 * Personal details shown on the site. Edit this file to change them.
 * Only add things that are true and that you are happy to publish.
 */
export const profile = {
  name: 'Jeet Kumbhar',
  role: 'Full Stack Developer',
  tagline: 'Building thoughtful digital experiences through code and creativity.',

  // Approved for publishing. CGPA and marks are deliberately left out.
  education: {
    degree: 'BE Information Technology',
    institution: 'Universal College of Engineering',
    date: 'May 2026',
  },

  bio: [
    "I'm a Full Stack Developer focused on building thoughtful digital experiences and practical web applications.",
    'I enjoy turning ideas into functional products — from designing intuitive user interfaces to developing the backend systems that power them. Working across the MERN stack, I focus on writing clean, maintainable code and building applications that solve real-world problems.',
    "Through personal and freelance projects, I've gained hands-on experience developing business management systems, billing applications, booking platforms, and other web-based solutions. These experiences have helped me understand not just how to build software, but how to approach problems from a user's perspective.",
    "I hold a Bachelor's degree in Information Technology from Universal College of Engineering, affiliated with the University of Mumbai.",
    "I'm continuously learning, experimenting with new technologies, and looking for opportunities to build meaningful products and grow as a developer.",
  ],

  /** Concise biography shown on mobile viewports (< 768px). */
  mobileBio: [
    "I'm a Full Stack Developer who enjoys turning ideas into practical, user-friendly web applications.",
    "I work with the MERN stack to build responsive interfaces, reliable backend systems, and solutions to real-world problems. Through personal and freelance projects, I've gained hands-on experience developing business management systems, billing applications, and booking platforms.",
    "I hold a Bachelor's degree in Information Technology from the University of Mumbai and am always looking to learn, build, and grow as a developer.",
  ],

  /**
   * Real portrait transparent PNG cutout (864x1080, 4:5).
   * Reused across both Hero and About so the browser fetches a single cached asset.
   */
  portrait: {
    src: '/images/jeet-portrait.png',
    alt: 'Jeet Kumbhar, Full Stack Developer',
    width: 864,
    height: 1080,
  },
}
