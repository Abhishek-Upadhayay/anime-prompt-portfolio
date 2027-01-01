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

## Hero background and face shake

Behind the hero is a full-width character image drawn by a WebGL shader (`src/components/HeroBackground.jsx`). When the pointer moves across the character's face, the face area jitters and splits into red and blue channels. The faster the pointer moves, the harder it shakes, and it settles once the pointer leaves. On touch screens, dragging across the face does the same. A hint chip fades out after the first shake.

The image shipped here, `public/hero-character.svg`, is original placeholder art of a character called Kaen. To use your own image:

1. Put an image you made, or have the rights to, in `public/`, for example `public/hero.jpg`. A 16:9 image of at least 1600×900 with the face on the right third works best.
2. In `src/content.js`, set `heroBackground.src` to `'/hero.jpg'` and update `alt`.
3. Set `heroBackground.face` to where the face is: `x` and `y` as fractions of the image width and height from the top-left corner, and `radius` as a fraction of the image height.

Without WebGL, the same image shows as a plain CSS background with no shake. With "reduce motion" turned on, the face doesn't shake.

## Edit the content

All text lives in [`src/content.js`](src/content.js):

- `profile`: name, role, tagline, email, bio and skills. These are placeholders ("Your Name", `hello@example.com`).
- `featured`: the Luffy vs. Doraemon case study and its three prompts.
- `projects`: gallery items. Each card shows a colour gradient from `palette`; add an `image` field with a URL or a path in `public/` to show a real render instead.
- `process`: the four workflow steps.

## Files

- `src/App.jsx`: page sections and animations
- `src/components/HeroScene.jsx`: the 3D hero scene (React Three Fiber)
- `src/components/HeroBackground.jsx`: the hero background image and face-shake shader
- `public/hero-character.svg`: original placeholder character art
- `src/styles.css`: styling and responsive layout
- `src/content.js`: all editable text

## Deploy

Import the repository into Vercel or Netlify with build command `npm run build` and output folder `dist`. The copy buttons need `https` or `localhost` to use the clipboard.

Character names belong to their respective rights holders. Gallery entries are fan-art prompt samples.
