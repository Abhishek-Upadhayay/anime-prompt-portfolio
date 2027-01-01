# Anime Prompt Portfolio

A one-page portfolio for an anime prompt designer, built with React, Vite and Framer Motion. It shows a filterable gallery of Midjourney Niji prompts, a Luffy vs. Doraemon case study with image, animation and Google Flow versions, and copy-to-clipboard buttons for every prompt.

The hero has a 3D scene built with React Three Fiber and Drei: a fire orb and an air orb clash around a pulsing energy core with shockwave rings and sparks. Hovering an orb makes it swell, and the scene tilts toward the pointer. The 3D code loads as a separate chunk after the page text. A 2D version shows while it loads, on devices without WebGL, and if the scene fails. With "reduce motion" turned on, the scene renders one still frame.

## Run it

Requires Node.js 18 or newer.

```bash
npm install
npm run dev      # http://localhost:3000
```

Build a static site into `dist/`:

```bash
npm run build
npm run preview  # serves the built files locally
```

## Edit the content

All text lives in [`src/content.js`](src/content.js):

- `profile`: name, role, tagline, email, bio and skills. These are placeholders ("Your Name", `hello@example.com`).
- `featured`: the Luffy vs. Doraemon case study and its three prompts.
- `projects`: gallery items. Each card shows a colour gradient from `palette`; add an `image` field with a URL or a path in `public/` to show a real render instead.
- `process`: the four workflow steps.

## Files

- `src/App.jsx`: page sections and animations
- `src/components/HeroScene.jsx`: the 3D hero scene (React Three Fiber)
- `src/styles.css`: styling and responsive layout
- `src/content.js`: all editable text

## Deploy

Import the repository into Vercel or Netlify with build command `npm run build` and output folder `dist`. The copy buttons need `https` or `localhost` to use the clipboard.

Character names belong to their respective rights holders. Gallery entries are fan-art prompt samples.
