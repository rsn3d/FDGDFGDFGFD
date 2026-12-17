/**
 * Skills are grouped into five disciplines. No fake percentages — each tool
 * simply states what it is used for.  `mono` is the monogram shown on its 3D tile.
 */
export const skillGroups = [
  {
    id: 'video',
    label: 'VIDEO PRODUCTION',
    blurb: 'Story-first editing, sound and colour — the backbone of every project.',
    skills: [
      { name: 'Adobe Premiere Pro', mono: 'Pr', note: 'Story-first editing, pacing and sound.' },
      { name: 'DaVinci Resolve', mono: 'Dv', note: 'Colour grading and finishing.' },
    ],
  },
  {
    id: 'motion',
    label: 'MOTION DESIGN',
    blurb: 'Type, shape and graphics that move with purpose.',
    skills: [
      { name: 'After Effects', mono: 'Ae', note: 'Motion graphics and compositing.' },
      { name: 'Illustrator', mono: 'Ai', note: 'Vector artwork and identity.' },
    ],
  },
  {
    id: '3d',
    label: '3D & CGI',
    blurb: 'Modelling, lighting, materials and animation in three dimensions.',
    skills: [
      { name: 'Blender', mono: 'Bl', note: 'Modelling, lighting and animation.' },
      { name: 'Cinema 4D', mono: 'C4', note: 'Motion-driven 3D and product visuals.' },
      { name: 'Maya', mono: 'Ma', note: 'Modelling and animation pipeline.' },
    ],
  },
  {
    id: 'vfx',
    label: 'VISUAL EFFECTS',
    blurb: 'Plates, matte painting and real-time worlds that sell the illusion.',
    skills: [
      { name: 'Photoshop', mono: 'Ps', note: 'Matte painting, plate prep and retouching.' },
      { name: 'Unreal Engine', mono: 'Ue', note: 'Real-time rendering and virtual production.' },
    ],
  },
  {
    id: 'tech',
    label: 'CREATIVE TECHNOLOGY',
    blurb: 'Generative tools, woven into a professional pipeline.',
    skills: [{ name: 'AI Video Workflows', mono: '', spark: true, note: 'Generative tools directed with a designer’s eye.' }],
  },
]
