// All portfolio text lives here. Edit this file to personalise the site.

// Hero background image. Put your own image in public/ and point `src` at it.
// `face` marks where the face is, as fractions of the image size measured from the
// top-left corner. `radius` is the face size as a fraction of the image height.
// The face shakes when the pointer moves over that area.
export const heroBackground = {
  src: '/hero-character.svg',
  alt: 'Kaen, an original anime character with teal swept hair and a dark high-collared coat',
  face: { x: 0.8, y: 0.38, radius: 0.16 },
}

export const profile = {
  name: 'Your Name',
  role: 'Anime prompt designer',
  tagline: 'I write Midjourney Niji and Google Flow prompts that produce studio-style anime stills and animated shots.',
  location: 'Remote',
  email: 'hello@example.com',
  availability: 'Open to commissions',
  bio: [
    'I design prompts for anime and manga art: character matchups, battle scenes, scenic key visuals and short animated shots.',
    'Each prompt is built in labelled sections so clients can swap a character, setting or mood without breaking the style. I deliver a Midjourney version with tuned parameters and a flag-free version for tools like Google Flow.',
  ],
  skills: [
    'Midjourney Niji 6',
    'Midjourney V7',
    'Google Flow',
    'Style references (--sref)',
    'Character references (--cref)',
    'Image-to-video motion prompts',
    'Studio and artist style matching',
  ],
}

const FEATURED_BASE = [
  '[Character] Monkey D. Luffy, straw hat, scar under his left eye, red open vest, intense grin, facing Doraemon, round blue robotic cat, red collar and yellow bell',
  '[Action] Luffy driving a fiery punch into a glowing air-cannon blast, Doraemon braced and firing the gadget, mid-impact 1v1',
  '[Scene] destroyed night city, shattered towers, burning rubble, cracked streets',
  '[Style] MAPPA, modern dynamic action, dark shonen cinematography',
  '[Genre] shonen battle, dramatic',
  '[Mood] fiery energy, bold high-contrast colors, intense expressions, dynamic poses, detailed linework, action lines',
].join(' | ')

export const featured = {
  title: 'Luffy vs. Doraemon',
  summary:
    'A fiery 1v1 in a destroyed night city, in MAPPA style. Delivered as a still, a manual animation prompt and a Google Flow version.',
  settings: [
    { label: 'Model', value: 'Niji 6' },
    { label: 'Aspect ratio', value: '16:9' },
    { label: 'Style ref', value: '3730983883' },
    { label: 'Style weight', value: '300' },
    { label: 'Motion', value: 'High' },
  ],
  prompts: [
    {
      id: 'image',
      label: 'Image',
      tool: 'Midjourney · Niji 6',
      note: 'Paste into Midjourney (web or Discord).',
      text: `${FEATURED_BASE} --niji 6 --ar 16:9 --sref 3730983883 --sw 300`,
    },
    {
      id: 'animation',
      label: 'Animation',
      tool: 'Midjourney Web · Animate Manually',
      note: 'Select the generated image in the web app, choose Animate Manually, then paste.',
      text: `${FEATURED_BASE} | [Animation] flames bursting on the punch, air-cannon glow pulsing outward, sparks and debris kicked into the air, speed streaks on the impact | [Camera] camera tracks the clash from the side --motion high`,
    },
    {
      id: 'flow',
      label: 'Google Flow',
      tool: 'Google Flow · no flags',
      note: 'Plain prose with no Midjourney parameters. Paste directly into Flow.',
      text: "Monkey D. Luffy, straw hat, scar under his left eye, red open vest, intense grin, in a fiery 1v1 against Doraemon, a round blue robotic cat with a red collar and yellow bell. Luffy drives a fiery punch into Doraemon's glowing air-cannon blast as Doraemon braces and fires. Destroyed night city, shattered towers, burning rubble, cracked streets. MAPPA style, modern dynamic action, dark shonen cinematography, bold high-contrast colors, detailed linework, action lines. Flames burst on the punch, the air-cannon glow pulses outward, sparks and debris fly, and the camera tracks the clash from the side. Widescreen 16:9.",
    },
  ],
}

export const categories = ['All', 'Shonen', 'Seinen', 'Shoujo', 'Scenic']

export const projects = [
  {
    id: 'luffy-doraemon',
    title: 'Luffy vs. Doraemon',
    category: 'Shonen',
    style: 'MAPPA',
    ratio: '16:9',
    palette: ['#ff6a00', '#2fa8ff'],
    summary: 'Crossover battle with fire and air-cannon effects.',
    prompt: `${FEATURED_BASE} --niji 6 --ar 16:9 --sref 3730983883 --sw 300`,
  },
  {
    id: 'forest-spirit',
    title: 'Forest Spirit',
    category: 'Scenic',
    style: 'Studio Ghibli',
    ratio: '16:9',
    palette: ['#7bc67b', '#f3d27a'],
    summary: 'A young adventurer meets a hidden spirit in a lush forest.',
    prompt:
      '[Character] young adventurer | [Action] discovering hidden forest spirit | [Scene] lush vegetation, enchanting forest | [Style] Studio Ghibli, Hayao Miyazaki | [Genre] magical realism, whimsical | [Mood] soft natural lighting --niji 6 --ar 16:9 --s 500',
  },
  {
    id: 'cathedral-demon',
    title: 'Cathedral Demon',
    category: 'Seinen',
    style: 'Kentaro Miura',
    ratio: '2:3',
    palette: ['#8a1c1c', '#1b1b24'],
    summary: 'A lone warrior squares off against a demon in a gothic cathedral.',
    prompt:
      '[Character] lone warrior, intense expression | [Action] facing demon, battle stance | [Scene] gothic cathedral, atmospheric | [Style] Berserk, Kentaro Miura | [Genre] dark fantasy, seinen | [Mood] hyper-detailed linework, dramatic shadows --niji 6 --ar 2:3 --s 800',
  },
  {
    id: 'transformation',
    title: 'Transformation',
    category: 'Shoujo',
    style: 'Naoko Takeuchi',
    ratio: '9:16',
    palette: ['#ff9ad5', '#b9a3ff'],
    summary: 'Magical girl mid-transformation against a starry sky.',
    prompt:
      '[Character] magical girl, adorable expression, big sparkling eyes | [Action] mid-transformation, dynamic graceful pose | [Scene] cosmic starry background, sparkles and ribbons | [Style] Sailor Moon, Naoko Takeuchi | [Genre] magical girl, shoujo, kawaii | [Mood] soft pastel colors, pink and lavender, soft glowing lighting --niji 6 --ar 9:16 --s 600',
  },
  {
    id: 'neo-tokyo-courier',
    title: 'Neo Tokyo Courier',
    category: 'Seinen',
    style: 'Katsuhiro Otomo',
    ratio: '21:9',
    palette: ['#ff2e63', '#08d9d6'],
    summary: 'A courier races through rain-soaked neon streets.',
    prompt:
      '[Character] courier, intense expression | [Action] racing on futuristic motorcycle, dynamic motion blur | [Scene] neon-lit Neo Tokyo streets, rain reflections on wet asphalt | [Style] Akira, Katsuhiro Otomo | [Genre] cyberpunk dystopia, seinen | [Mood] bold high-contrast colors, dramatic lighting, intricate machinery --niji 6 --ar 21:9 --s 750',
  },
  {
    id: 'golden-meadow',
    title: 'Golden Meadow',
    category: 'Scenic',
    style: 'Studio Ghibli',
    ratio: '16:9',
    palette: ['#f6b352', '#9ad0ec'],
    summary: 'A quiet walk through a sunlit meadow at golden hour.',
    prompt:
      '[Character] young girl | [Action] walking through meadow | [Scene] sunlit meadow, wildflowers swaying | [Style] Studio Ghibli | [Genre] magical realism, cinematic | [Mood] soft golden hour lighting, atmospheric haze, peaceful --niji 6 --ar 16:9 --sref 3408846050 --sw 300',
  },
]

export const process = [
  { title: 'Brief', body: 'You share characters, setting, mood and where the art will be used. I confirm the aspect ratio and model.' },
  { title: 'Style match', body: 'I pick the studio or artist look and a matching style reference, then set its weight.' },
  { title: 'Prompt build', body: 'I write a sectioned prompt so each element can be changed on its own, and test it in Midjourney.' },
  { title: 'Delivery', body: 'You get the image prompt, an optional animation prompt and a flag-free version for Google Flow.' },
]
