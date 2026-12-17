/**
 * PROJECTS — the single place to edit your work.
 * ----------------------------------------------------------------------------
 * Replace the files in /public/assets/... (same names) OR change the paths below.
 * Nothing else in the code needs to change.
 *
 * Fields
 *   id           unique slug
 *   title        project name
 *   category     one of: video-editing | motion-graphics | 3d-cgi | vfx | graphic-design | ai-visual | showreel
 *   description  one or two sentences
 *   video        path to an .mp4 / .webm inside /public  (or a full https:// URL)
 *   embed        OPTIONAL YouTube / Vimeo link — used instead of `video` when set
 *   image        OPTIONAL full-size image (for graphic design / image-only projects)
 *   thumbnail    16:9 poster frame (.webp / .jpg / .png). Missing -> auto placeholder
 *   software     list of tools shown as chips
 *   featured     true = also shown on the floating screens in the hero
 *
 * Paths may start with "/" or not — both work on GitHub Pages thanks to asset().
 * If a file is missing the site shows an elegant placeholder instead of a broken player.
 */

export const categories = [
  { id: 'video-editing', index: '01', label: 'VIDEO EDITING', blurb: 'Story, rhythm and sound — cut with intent.' },
  { id: 'motion-graphics', index: '02', label: 'MOTION GRAPHICS', blurb: 'Type, shape and motion in perfect time.' },
  { id: '3d-cgi', index: '03', label: '3D CGI & ANIMATION', blurb: 'Worlds, products and ideas built in three dimensions.' },
  { id: 'vfx', index: '04', label: 'VISUAL EFFECTS', blurb: 'Invisible craft that makes the impossible believable.' },
  { id: 'graphic-design', index: '05', label: 'GRAPHIC DESIGN', blurb: 'Identity, poster and layout with a clear point of view.' },
  { id: 'ai-visual', index: '06', label: 'AI VISUAL CREATION', blurb: 'Generative tools, directed with a designer’s eye.' },
  { id: 'showreel', index: '07', label: 'SHOWREEL', blurb: 'The best of everything, in one reel.' },
]

export const projects = [
  // 01 — VIDEO EDITING
  {
    id: 'video-editing-01',
    title: 'Brand Story Edit',
    category: 'video-editing',
    description: 'A narrative-driven brand film shaped through pacing, sound design and colour.',
    video: '/assets/videos/video-editing-01.mp4',
    thumbnail: '/assets/images/thumbnails/video-editing-01.webp',
    software: ['Premiere Pro', 'DaVinci Resolve'],
    featured: true,
  },
  {
    id: 'video-editing-02',
    title: 'Social Cutdowns',
    category: 'video-editing',
    description: 'Fast, platform-native edits built to hold attention on short-form channels.',
    video: '/assets/videos/video-editing-02.mp4',
    thumbnail: '/assets/images/thumbnails/video-editing-02.webp',
    software: ['Premiere Pro', 'After Effects'],
    featured: false,
  },

  // 02 — MOTION GRAPHICS
  {
    id: 'motion-graphics-01',
    title: 'Kinetic Type Reel',
    category: 'motion-graphics',
    description: 'Rhythmic typography and shape animation timed tightly to the beat.',
    video: '/assets/videos/motion-graphics-01.mp4',
    thumbnail: '/assets/images/thumbnails/motion-graphics-01.webp',
    software: ['After Effects', 'Illustrator'],
    featured: true,
  },
  {
    id: 'motion-graphics-02',
    title: 'Animated Identity',
    category: 'motion-graphics',
    description: 'A logo and brand system brought to life with fluid, purposeful motion.',
    video: '/assets/videos/motion-graphics-02.mp4',
    thumbnail: '/assets/images/thumbnails/motion-graphics-02.webp',
    software: ['After Effects', 'Illustrator'],
    featured: false,
  },

  // 03 — 3D CGI & ANIMATION
  {
    id: '3d-animation-01',
    title: 'Medical Animation',
    category: '3d-cgi',
    description: 'High-quality medical visualization.',
    video: '/assets/videos/3d-animation-01.mp4',
    thumbnail: '/assets/images/thumbnails/3d-animation-01.webp',
    software: ['Blender', 'After Effects'],
    featured: true,
  },
  {
    id: '3d-animation-02',
    title: 'Product Visualisation',
    category: '3d-cgi',
    description: 'Photoreal product shots with studio lighting, materials and camera moves.',
    video: '/assets/videos/3d-animation-02.mp4',
    thumbnail: '/assets/images/thumbnails/3d-animation-02.webp',
    software: ['Cinema 4D', 'After Effects'],
    featured: false,
  },

  // 04 — VISUAL EFFECTS
  {
    id: 'vfx-01',
    title: 'Compositing & Cleanup',
    category: 'vfx',
    description: 'Seamless plate cleanup, tracking and compositing for live-action footage.',
    video: '/assets/videos/vfx-01.mp4',
    thumbnail: '/assets/images/thumbnails/vfx-01.webp',
    software: ['After Effects', 'DaVinci Resolve'],
    featured: true,
  },
  {
    id: 'vfx-02',
    title: 'Virtual Production Test',
    category: 'vfx',
    description: 'Real-time environments and in-camera style visuals built in Unreal Engine.',
    video: '/assets/videos/vfx-02.mp4',
    thumbnail: '/assets/images/thumbnails/vfx-02.webp',
    software: ['Unreal Engine', 'Blender'],
    featured: false,
  },

  // 05 — GRAPHIC DESIGN (image based — no video needed)
  {
    id: 'graphic-design-01',
    title: 'Poster Series',
    category: 'graphic-design',
    description: 'Bold typographic posters with a clear visual hierarchy.',
    video: null,
    image: '/assets/images/project-01.jpg',
    thumbnail: '/assets/images/thumbnails/graphic-design-01.webp',
    software: ['Photoshop', 'Illustrator'],
    featured: false,
  },
  {
    id: 'graphic-design-02',
    title: 'Brand Identity Suite',
    category: 'graphic-design',
    description: 'Logo, colour and layout system designed to stay consistent across every medium.',
    video: null,
    image: '/assets/images/project-02.jpg',
    thumbnail: '/assets/images/thumbnails/graphic-design-02.webp',
    software: ['Illustrator', 'Photoshop'],
    featured: false,
  },

  // 06 — AI VISUAL CREATION
  {
    id: 'ai-creation-01',
    title: 'AI Concept Film',
    category: 'ai-visual',
    description: 'A concept short built with AI video workflows, then edited and graded by hand.',
    video: '/assets/videos/ai-creation-01.mp4',
    thumbnail: '/assets/images/thumbnails/ai-creation-01.webp',
    software: ['AI Tools', 'Premiere Pro'],
    featured: true,
  },
  {
    id: 'ai-creation-02',
    title: 'AI Image Series',
    category: 'ai-visual',
    description: 'Art-directed AI imagery refined and composited into one cohesive series.',
    video: null,
    image: '/assets/images/project-03.jpg',
    thumbnail: '/assets/images/thumbnails/ai-creation-02.webp',
    software: ['AI Tools', 'Photoshop'],
    featured: false,
  },

  // 07 — SHOWREEL
  {
    id: 'showreel',
    title: 'Showreel 2026',
    category: 'showreel',
    description: 'A cinematic reel of selected work across editing, motion, 3D and VFX.',
    video: '/assets/videos/showreel.mp4',
    thumbnail: '/assets/images/thumbnails/showreel.webp',
    software: ['Premiere Pro', 'After Effects', 'Blender', 'DaVinci Resolve'],
    featured: true,
  },
]

export const showreel = projects.find((p) => p.id === 'showreel')

export const categoryOf = (project) =>
  categories.find((c) => c.id === project.category || c.label.toLowerCase() === String(project.category).toLowerCase()) || {
    id: project.category,
    index: '00',
    label: String(project.category || 'PROJECT').toUpperCase(),
    blurb: '',
  }

/** 'video' | 'embed' | 'image' — decides which player the modal uses. */
export const kindOf = (project) => (project.embed ? 'embed' : project.video ? 'video' : 'image')

/** The file the placeholder tells you to add. */
export const expectedFile = (project) => project.embed || project.video || project.image || project.thumbnail

export const projectIndex = (project) => projects.findIndex((p) => p.id === project.id)
