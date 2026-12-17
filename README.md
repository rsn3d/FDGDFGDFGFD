# Raushan Chaudhary — Cinematic 3D Portfolio

A real-time 3D portfolio built with **React + Vite + Three.js (React Three Fiber, Drei) + GSAP + Framer Motion + Lenis + Lucide**.
No backend. Deploys to **GitHub Pages** with the included GitHub Actions workflow.

```
npm install
npm run dev        # http://localhost:5173
npm run build      # production build -> dist/
npm run preview    # serve the production build
```

Requires Node 18+ (Node 20 recommended).

---

## 1. Replace your videos, thumbnails and showreel

**Everything about your work lives in one file: [`src/data/projects.js`](src/data/projects.js).**
You never need to touch the components.

### The quick way (keep the default names)
Drop your files into these folders using the **exact names** below. Done.

| What | Put it here |
|---|---|
| Showreel | `public/assets/videos/showreel.mp4` |
| Video editing | `public/assets/videos/video-editing-01.mp4`, `video-editing-02.mp4` |
| Motion graphics | `public/assets/videos/motion-graphics-01.mp4`, `motion-graphics-02.mp4` |
| 3D CGI & animation | `public/assets/videos/3d-animation-01.mp4`, `3d-animation-02.mp4` |
| Visual effects | `public/assets/videos/vfx-01.mp4`, `vfx-02.mp4` |
| AI visual creation | `public/assets/videos/ai-creation-01.mp4` |
| Thumbnails (16:9) | `public/assets/images/thumbnails/<same-name-as-video>.webp` — e.g. `video-editing-01.webp`, `showreel.webp` |
| Graphic design images | `public/assets/images/project-01.jpg`, `project-02.jpg`, `project-03.jpg` |
| Optional 3D set dressing | `public/assets/models/studio.glb` |
| Resume | `public/assets/resume/Raushan-Chaudhary-Resume.pdf` |

Until a file exists, that slot shows an elegant placeholder that **tells you the exact file name it is waiting for**. Nothing ever breaks.

### The flexible way (your own names, titles, new projects)
Open `src/data/projects.js`. Each project looks like this:

```js
{
  id: '3d-animation-01',
  title: 'Medical Animation',
  category: '3d-cgi',            // video-editing | motion-graphics | 3d-cgi | vfx | graphic-design | ai-visual | showreel
  description: 'High-quality medical visualization.',
  video: '/assets/videos/medical-animation.mp4',
  thumbnail: '/assets/images/thumbnails/medical-animation.webp',
  software: ['Blender', 'After Effects'],
  featured: true,                // true = also shown on the floating screens in the hero
}
```

* **Change a video** → edit `video`. **Change a poster frame** → edit `thumbnail`.
* **Add a project** → copy one block, give it a new unique `id`, save. It appears in the 3D gallery, the grid and the player automatically.
* **Remove a project** → delete its block.
* **YouTube / Vimeo instead of a file** → add `embed: 'https://www.youtube.com/watch?v=XXXX'` (the `video` field is then ignored).
* **Image-only project** (graphic design) → set `video: null` and `image: '/assets/images/your-image.jpg'`.
* Paths can start with `/` or not — both work locally and on GitHub Pages.

> **After adding files:** with `npm run dev` running, new files are detected automatically (the page reloads).
> For the live site, commit + push — the workflow rebuilds and republishes.

### Video tips
* Export **H.264 .mp4, 1080p, 8–16 Mbps, AAC audio** — small and plays everywhere.
* GitHub blocks single files over **100 MB** and the Pages site should stay under **1 GB**. For long or heavy videos, upload to YouTube/Vimeo and use `embed`, or host the file elsewhere and paste the full `https://…` link into `video`.
* Videos are **never** loaded until needed: only the project you open (or hover for a few hundred milliseconds in the gallery) is requested, with `preload="metadata"`.
* Thumbnails: **WebP, 1280×720, under ~250 KB** each.

---

## 2. Replace your contact details

Edit **`src/data/site.js`**:

```js
email:     'hello@yourdomain.com',
instagram: 'https://instagram.com/yourhandle',
linkedin:  'https://www.linkedin.com/in/yourname',
location:  'India',
resume:    'assets/resume/Raushan-Chaudhary-Resume.pdf',
```

While a value still contains square brackets (`[YOUR EMAIL]`) the text is displayed as a placeholder, and the matching button shows a small reminder instead of a dead link.
The footer year and your name are in the same file.

---

## 3. Deploy to GitHub Pages

1. Create a repository on GitHub and push this project to the **`main`** branch.
2. In the repo: **Settings → Pages → Build and deployment → Source: _GitHub Actions_**.
3. Push (or run the workflow manually from the **Actions** tab). The site appears at
   `https://<username>.github.io/<repository>/` (or `https://<username>.github.io/` if the repo is named `<username>.github.io`).

The base path is relative (`./`), so the build works under any repository name, folder or host with no configuration. Every media URL in the app goes through `asset()` in `src/lib/assets.js`.

Custom domain? Add a `public/CNAME` file containing your domain, and set the `VITE_BASE` env in the workflow to `/`.

---

## 4. Customising the look

| Want to change… | Edit |
|---|---|
| Colours, fonts, spacing | `:root` tokens at the top of `src/styles/global.css` |
| Skills groups & text | `src/data/skills.js` |
| Software in the orbit (and optional official logos) | `src/data/software.js` |
| Section copy | `About.jsx`, `Showreel.jsx`, `Contact.jsx` |
| Hero studio (props, camera path, floating screens) | `src/components/three/HeroScene.jsx` and `Studio.jsx` |
| Gallery layout / camera | `src/lib/gallery.js`, `src/components/three/GalleryScene.jsx` |

**Software icons:** the orbit uses clean monogram tiles on purpose, so no brand logo is ever redrawn incorrectly. To use an official logo, save a transparent PNG/WebP in `public/assets/images/software/` and set its `logo` path in `src/data/software.js`.

---

## 5. How it's built (performance)

* **Quality tiers** — `high` (reflective floor, depth of field, glass transmission, shadows), `medium`, `low` (phones: no shadows, fewer props, lighter textures). Chosen automatically from device capability. Force one while testing with `?tier=high|medium|low` in the URL.
* **Lazy 3D** — each scene is a separate code chunk, mounted only when its section nears the viewport, and paused (`frameloop="never"`) when off-screen.
* **Lazy media** — videos/models are checked against a build-time manifest (zero failed requests) and loaded only on demand.
* **Clean-up** — textures, geometries, materials, video elements and object URLs are disposed on unmount.
* **Accessibility** — respects `prefers-reduced-motion` (no camera travel, no smooth-scroll, gallery opens in grid view), keyboard-operable player (`Space` play/pause, `F` full screen, `M` mute, `←/→` previous/next project, `Esc` close), focus returns to where you were after closing.
* **No WebGL?** A designed 2D fallback is shown automatically and every section stays fully usable.
* **Grid view** — the gallery has a "Grid" toggle for an accessible, fast alternative to the 3D view.

## 6. Project structure

```
src/
  components/    Navbar, Hero3D, About, Portfolio3D, ProjectCard, VideoModal, Showreel,
                 Skills3D, Software, Contact, LoadingScreen (+ three/ = the 3D scenes)
  data/          projects.js  site.js  skills.js  software.js
  lib/           assets, device tiers, scroll (Lenis+GSAP), textures, pointer parallax…
  styles/        global.css
  App.jsx  main.jsx
public/assets/   videos/  images/  models/  resume/
.github/workflows/deploy.yml
```

Inspired by the *feel* of cinematic game-trailer direction only — no third-party logos, characters or artwork are used.
