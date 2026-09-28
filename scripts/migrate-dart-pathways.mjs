// DART pathways content migration (see DART_PATHWAYS_PLAN.md and the approved plan).
// Usage: node scripts/migrate-dart-pathways.mjs <repoRoot> [contentDir] [--only=cleanup|content]
// - Edits existing frontmatter surgically (only touched keys change), verified by re-parsing.
// - Creates new files with gray-matter (same serializer the CMS uses).
// - Never touches v/ snapshot files.
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'

const args = process.argv.slice(2).filter((a) => !a.startsWith('--'))
const only = (process.argv.find((a) => a.startsWith('--only=')) ?? '').slice('--only='.length)
const run = (part) => !only || only === part
const repoRoot = path.resolve(args[0] ?? '.')
const contentDir = path.resolve(args[1] ?? path.join(repoRoot, 'content'))
const require = createRequire(path.join(repoRoot, 'package.json'))
const YAML = require('yaml')
const matter = require('gray-matter')

const DATE = '2026-09-28T12:00:00.000Z'
const AUTHOR = { author: 'Michael Collins', authorUrl: 'https://michaelcollins.xyz' }
const FOUNDATIONS_PREREQ = [{ __typename: 'pathways', pathway: 'cgi-foundations' }]
const log = (...a) => console.log(...a)

// ---------- helpers ----------
const fileFor = (ref) => path.join(contentDir, ref, 'index.md')

function readDoc(ref) {
  const file = ref.endsWith('.md') ? path.join(contentDir, ref) : fileFor(ref)
  const src = fs.readFileSync(file, 'utf8')
  const m = src.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/)
  if (!m) throw new Error(`No frontmatter: ${file}`)
  const doc = YAML.parseDocument(m[1])
  if (doc.errors.length) throw new Error(`YAML error in ${file}: ${doc.errors[0].message}`)
  return { file, fm: m[1], body: m[2], data: doc.toJS() }
}

// Surgical frontmatter edits: only the touched key's text changes, so folded
// scalars and quoting elsewhere in the file stay byte-for-byte identical.
function findPair(text, key) {
  const doc = YAML.parseDocument(text)
  const pair = doc.contents.items.find((p) => p.key?.value === key)
  if (!pair) return null
  return { start: pair.key.range[0], end: pair.value ? pair.value.range[2] : pair.key.range[2] }
}
const render = (key, value) => YAML.stringify({ [key]: value })

function canon(v) {
  if (Array.isArray(v)) return v.map(canon)
  if (v && typeof v === 'object') return Object.fromEntries(Object.keys(v).sort().map((k) => [k, canon(v[k])]))
  return v
}

// ops: { set: {key: value}, del: [keys] }
function edit(ref, { set = {}, del = [], body } = {}) {
  const d = readDoc(ref)
  let text = d.fm + '\n'
  for (const key of del) {
    const r = findPair(text, key)
    if (r) text = text.slice(0, r.start) + text.slice(r.end)
  }
  for (const [key, value] of Object.entries(set)) {
    const r = findPair(text, key)
    text = r ? text.slice(0, r.start) + render(key, value) + text.slice(r.end) : text + render(key, value)
  }
  const fm = text.replace(/\n$/, '')
  // Verify: the result parses and equals the intended data exactly.
  const after = YAML.parseDocument(fm)
  if (after.errors.length) throw new Error(`Edit broke YAML in ${d.file}: ${after.errors[0].message}`)
  const expected = { ...d.data }
  for (const k of del) delete expected[k]
  Object.assign(expected, set)
  if (JSON.stringify(canon(after.toJS())) !== JSON.stringify(canon(expected))) throw new Error(`Edit mismatch in ${d.file}`)
  const newBody = typeof body === 'function' ? body(d.body) : d.body
  fs.writeFileSync(d.file, `---\n${fm}\n---\n${newBody}`)
  log('  edited', path.relative(contentDir, d.file))
}

function create(ref, data, body) {
  const file = fileFor(ref)
  if (fs.existsSync(file)) { log('  exists, skipped', ref); return }
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, matter.stringify(body.trim() + '\n', data))
  log('  created', path.relative(repoRoot, file))
}

const node = (ref, title, extra = {}) => ({ title, path: ref.split('/').pop(), content: ref, ...extra })
const group = (title, items, extra = {}) => ({
  title,
  path: title.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
  ...extra,
  items,
})

if (run('cleanup')) {
// ---------- 1. Rubrics: remove the injected allowEmbed line ----------
// add-allowembed.js inserted `allowEmbed: true` inside the last criterion's folded
// description. Removing that line lets the description continue; re-add the key properly.
log('Rubrics')
for (const r of ['exercise', 'project', 'task', 'written-statement']) {
  const file = path.join(contentDir, 'rubrics', `${r}.md`)
  let src = fs.readFileSync(file, 'utf8')
  const m = src.match(/^---\n([\s\S]*?)\n---/)
  let fm = m[1]
  if (!/\nallowEmbed: true\n\s+\S/.test(fm)) { log('  already clean', r); continue }
  fm = fm.replace(/\nallowEmbed: true\n(?=\s+\S)/, '\n') + '\nallowEmbed: true'
  const parsed = YAML.parse(fm)
  if (parsed.allowEmbed !== true) throw new Error(`rubric ${r}: allowEmbed not boolean after fix`)
  fs.writeFileSync(file, src.replace(m[1], fm))
  log('  fixed', r, '→ last criterion:', JSON.stringify(parsed.criteria.at(-1).description.slice(-45)))
}

// ---------- 2. compositing specialization: empty title swallowed by date ----------
log('Compositing specialization')
{
  const file = fileFor('specializations/compositing')
  const src = fs.readFileSync(file, 'utf8')
  const broken = 'title: |\ndate: 2026-01-12T12:00:00.000Z\n  Compositing\n'
  if (src.includes(broken)) {
    fs.writeFileSync(file, src.replace(broken, 'title: Compositing\ndate: 2026-01-12T12:00:00.000Z\n'))
    log('  fixed title/date')
  } else log('  already clean')
}

}

if (run('content')) {
// ---------- 3. New CGI Foundations pathway ----------
log('CGI Foundations pathway')
const spec = readDoc('specializations/cgi-foundations').data
create('pathways/cgi-foundations', {
  title: 'CGI Foundations',
  date: DATE,
  slug: 'cgi-foundations',
  type: 'oer:Course',
  description: 'The shared starting point for every DART pathway: the concepts and workflows of computer-generated imagery, from modeling and texturing to lighting, camera and rendering, practiced on two subjects and brought together in a final project.',
  difficulty: 'Beginner',
  courses: ['DART 203', 'DART 303'],
  targetRole: spec.targetRole ?? '3D Artist',
  whoItsFor: 'Everyone starting out in 3D. Take it as DART 203, or in your first run of DART 303 if you have not taken DART 203.',
  skills: spec.skills,
  tools: spec.tools,
  learningObjectives: spec.learningObjectives,
  prerequisites: [],
  testOutCriteria: [
    'Polygonal models have good edge flow',
    'Models have appropriate polygon density',
    'Textures have minimal stretching',
    'UVs are clearly laid out and well packed',
    'PBR materials are properly configured',
    'Good file and asset organization',
    'Scene is well lit using scene lights or emissive materials',
    'Renders are high quality',
    'B+ or better on all lecture quizzes',
  ],
  outline: [
    group('Orientation', [node('lessons/history-of-cgi', 'History of CGI')]),
    group('Modeling', [
      node('lessons/3d-modeling-fundamentals', '3D Modeling Fundamentals'),
      node('lectures/introduction-to-modeling', 'Introduction to Modeling'),
      node('exercises/modeling-the-airline-chair', 'Modeling the Airline Chair'),
      node('exercises/modeling-a-room', 'Modeling a room'),
    ]),
    group('Texturing', [
      node('lessons/texturing-uv-mapping', 'Texturing and UV Mapping'),
      node('lectures/introduction-to-texturing', 'Introduction to Texturing'),
      node('exercises/texturing-the-airline-chair', 'Texturing the Airline Chair'),
      node('exercises/texturing-a-room', 'Texturing a room'),
    ]),
    group('Lighting, camera & rendering', [
      node('lessons/lighting-principles', 'Lighting Principles'),
      node('lessons/camera-composition', 'Camera and Composition'),
      node('lessons/rendering-techniques', 'Rendering Techniques'),
      node('lectures/introduction-to-cameras-lighting-and-rendering', 'Introduction to Cameras, Lighting, and Rendering'),
      node('exercises/lighting-and-rendering-the-airline-chair', 'Lighting and Rendering the Airline Chair'),
      node('exercises/rendering-a-room', 'Rendering a room'),
    ]),
    group('Project', [
      node('projects/you-dont-see-that-everyday-objects', "You don't see that everyday objects"),
      node('projects/you-dont-see-that-everyday-object-posters', "You don't see that everyday object posters"),
    ]),
  ],
  tags: ['CGI', 'Foundations', 'Modeling', 'Texturing', 'Lighting', 'Rendering', 'Blender'],
  published: true,
  allowEmbed: true,
  license: 'CC BY 4.0',
  version: '1.0.0',
  versionStatus: 'latest',
  ...AUTHOR,
}, `
CGI Foundations is where every DART pathway starts. You will learn how 3D images are made, from polygons to pixels, and practice each stage of the pipeline twice: once on an airline chair and once on a room. The pathway ends with a project that brings modeling, texturing, lighting and rendering together in work of your own.

## After Foundations

Foundations is the prerequisite for every other pathway. On your next run of DART 303, choose a pathway that fits your interests, or explore them now to plan ahead.
`)

// ---------- 4. Placeholder items for Game Artist ----------
log('Placeholders')
// The site marks placeholders with an "In development" badge and note, so the
// body only carries what the item is meant to become.
const placeholderBody = (intent, objectives) => `
${intent}

## Learning Objectives

${objectives.map((o, i) => `${i + 1}. ${o}`).join('\n')}
`
const itemBase = (title, slug, difficulty, tags) => ({
  title, date: DATE, slug, difficulty,
  courses: ['DART 303'],
  license: 'CC BY 4.0',
  ...(tags ? { tags } : {}),
  ...AUTHOR,
  published: true,
  allowEmbed: true,
  version: '1.0.0',
  versionStatus: 'latest',
  placeholder: true,
})

create('lessons/realtime-asset-budgets', {
  title: 'Real-time Asset Budgets',
  date: DATE,
  slug: 'realtime-asset-budgets',
  type: 'oer:LearningComponent',
  description: 'How game engines render your work, and the budgets that follow from it: polygon counts, texel density, draw calls and texture memory.',
  estimatedDuration: '3 hours',
  courses: ['DART 303'],
  learningObjectives: [
    'Explain how real-time rendering differs from offline rendering',
    'Estimate polygon and texture budgets for an asset',
    'Apply consistent texel density across a set of assets',
    'Reduce draw calls with shared materials and texture atlases',
  ],
  published: true,
  allowEmbed: true,
  license: 'CC BY 4.0',
  ...AUTHOR,
  version: '1.0.0',
  versionStatus: 'latest',
  placeholder: true,
}, `
How game engines render your work, and the budgets that follow from it: polygon counts, texel density, draw calls and texture memory.
`)

const placeholders = [
  ['exercises', 'blocking-out-a-game-space', 'Blocking Out a Game Space', 'Beginner', ['Blender'],
    'Block out a small playable space with simple primitives to test scale, layout and sightlines before any detailed modeling.',
    ['Establish player scale and metrics for a space', 'Lay out a space for navigation and focal points', 'Iterate on a greybox before committing to detail']],
  ['exercises', 'texturing-low-poly-assets-with-a-palette-texture', 'Texturing Low-poly Assets with a Palette Texture', 'Beginner', ['Blender'],
    'Texture a set of low-poly assets with a single shared color-palette texture, a common technique for stylized games.',
    ['Unwrap UVs onto a shared palette texture', 'Use one material across many assets', 'Keep a consistent stylized color scheme']],
  ['exercises', 'baking-normal-maps', 'Baking Normal Maps', 'Advanced', ['Blender'],
    'Bake detail from a high-poly sculpt onto a low-poly, game-ready mesh using normal and ambient occlusion maps.',
    ['Prepare high- and low-poly meshes for baking', 'Set up a cage and bake normal and ambient occlusion maps', 'Diagnose and fix common baking artifacts']],
  ['exercises', 'importing-assets-into-playcanvas', 'Importing Assets into PlayCanvas', 'Beginner', ['Blender', 'PlayCanvas'],
    'Export models and textures from Blender and bring them into PlayCanvas with correct scale, materials and lighting.',
    ['Export glTF/GLB files with correct transforms', 'Set up PBR materials in PlayCanvas', 'Light and preview assets in a real-time scene']],
  ['projects', 'stylized-prop-set', 'Stylized Prop Set', 'Beginner', ['Blender', 'PlayCanvas'],
    'Design and build a small set of stylized, game-ready props that share a palette and style, and present them in a real-time engine.',
    ['Design a cohesive set of props', 'Build each prop within a polygon budget', 'Texture the set with a shared palette', 'Present the set in PlayCanvas']],
  ['projects', 'modular-environment-kit', 'Modular Environment Kit', 'Intermediate', ['Blender', 'PlayCanvas'],
    'Build a kit of modular environment pieces that snap together on a grid, then use it to assemble a small scene.',
    ['Plan a modular grid and pivot conventions', 'Model and texture reusable pieces', 'Assemble a scene from the kit in a real-time engine']],
]
for (const [col, slug, title, diff, tags, intent, objectives] of placeholders) {
  create(`${col}/${slug}`, itemBase(title, slug, diff, tags), placeholderBody(intent, objectives))
}

// ---------- 5. Game Artist: outline + levels ----------
log('Game Artist')
const B = { level: 'Beginner' }, I = { level: 'Intermediate' }, A = { level: 'Advanced' }
edit('pathways/game-artist', {
  del: ['specializations', 'difficulty', 'estimatedDuration'],
  set: {
  courses: ['DART 303'],
  prerequisites: FOUNDATIONS_PREREQ,
  targetRole: 'Game Artist',
  levels: ['Beginner', 'Intermediate', 'Advanced'],
  outline: [
    group('Game art in real time', [
      node('lessons/realtime-engines', 'Real-time Engines'),
      node('lessons/environment-design-realtime', 'Environment Design for Real-time'),
      node('lessons/realtime-asset-budgets', 'Real-time Asset Budgets'),
    ]),
    group('Concept & blockout', [
      node('lessons/drawing-for-3d-design', 'Drawing for 3D Design'),
      node('tutorials/creating-blockouts-for-games', 'Creating Blockouts for Games'),
      node('exercises/blocking-out-a-game-space', 'Blocking Out a Game Space'),
    ]),
    group('Modeling game assets', [
      node('exercises/modeling-a-low-poly-animal-and-introduction-to-particles', 'Modeling a Low Poly Animal and Introduction to Particles', B),
      node('exercises/low-poly-non-photorealistic-rendering', 'Low poly non-photorealistic rendering', B),
      node('lessons/hard-surface-modeling', 'Hard Surface Modeling', I),
      node('exercises/modeling-random-objects', 'Modeling random objects', I),
      node('lessons/digital-sculpting', 'Digital Sculpting', A),
      node('exercises/modeling-and-sculpting-a-sea-creature', 'Modeling and sculpting a sea creature', A),
    ]),
    group('Texturing for real time', [
      node('exercises/texturing-low-poly-assets-with-a-palette-texture', 'Texturing Low-poly Assets with a Palette Texture', B),
      node('exercises/texturing-random-objects', 'Texturing random objects', I),
      node('exercises/sculpting-retopo-and-texturing', 'Sculpting, retopo, and texturing', A),
      node('exercises/baking-normal-maps', 'Baking Normal Maps', A),
    ]),
    group('Into the engine', [
      node('exercises/importing-assets-into-playcanvas', 'Importing Assets into PlayCanvas'),
    ]),
    group('Project', [
      node('projects/stylized-prop-set', 'Stylized Prop Set', B),
      node('projects/modular-environment-kit', 'Modular Environment Kit', I),
      node('projects/realtime-game-environment', 'Realtime Game Environment', A),
    ]),
  ],
  },
})

// ---------- 6. Partially built pathways: in development, require Foundations ----------
log('Partially built pathways')
for (const p of ['compositor', 'short-film', 'short-film-and-vfx']) {
  const specs = (readDoc(`pathways/${p}`).data.specializations ?? []).filter((x) => x !== 'cgi-foundations')
  edit(`pathways/${p}`, { set: { specializations: specs, prerequisites: FOUNDATIONS_PREREQ, placeholder: true } })
}

// ---------- 7. Empty pathways: in development, require Foundations, strip filler ----------
log('Empty pathways')
const empties = ['digital-fabrication', 'game-design-and-development', 'illustration-and-visualization', 'lighting-and-cinematography', 'motion-graphics', 'product-design', 'production-management', 'visual-effects-vfx']
for (const p of empties) {
  edit(`pathways/${p}`, {
    set: { prerequisites: FOUNDATIONS_PREREQ, placeholder: true },
    // Keep the lead paragraph; drop the template sections.
    body: (b) => b
      .replace(/\n## Learning Objectives\n+objective example\n*/g, '\n')
      .replace(/\n## Examples\n+- Example artist or studio\n*/g, '\n')
      .replace(/\n## Specializations\n+This pathway includes the following specializations:\s*$/g, '\n')
      .replace(/^\n?\s*/, '\n').replace(/\n{3,}/g, '\n\n').replace(/\s*$/, '\n'),
  })
}

// ---------- 8. Retire duplicates (soft) ----------
log('Retire')
for (const ref of ['pathways/fundamentals', 'specializations/fundamentals', 'specializations/cgi-foundations']) {
  edit(ref, { set: { published: false, versionStatus: 'deprecated' } })
}

// ---------- 9. Stub lessons are placeholders ----------
log('Stub lessons')
const stubLessons = ['3d-modeling-fundamentals', 'animation-principles', 'ar-vr-development', 'camera-composition', 'character-rigging', 'constraints-animation-controls', 'deformers-shape-keys', 'digital-sculpting', 'drawing-for-3d-design', 'environment-design-realtime', 'exporting-delivery', 'hard-surface-modeling', 'history-of-cgi', 'lighting-principles', 'match-moving-camera-tracking', 'particle-simulation', 'physics-simulation-fundamentals', 'post-effects-color-grading', 'procedural-compositing-workflows', 'realtime-engines', 'render-layers-passes', 'rendering-techniques', 'texturing-uv-mapping', 'vfx-compositing-integration']
for (const l of stubLessons) edit(`lessons/${l}`, { set: { placeholder: true } })

// ---------- 10. Foundations lessons: outlines match their topic ----------
log('Foundations lesson outlines')
const lessonOutlines = {
  '3d-modeling-fundamentals': [
    group('Lecture', [node('lectures/introduction-to-modeling', 'Introduction to Modeling')]),
    group('Exercises', [node('exercises/modeling-the-airline-chair', 'Modeling the Airline Chair'), node('exercises/modeling-a-room', 'Modeling a room')]),
  ],
  'texturing-uv-mapping': [
    group('Lecture', [node('lectures/introduction-to-texturing', 'Introduction to Texturing')]),
    group('Exercises', [node('exercises/texturing-the-airline-chair', 'Texturing the Airline Chair'), node('exercises/texturing-a-room', 'Texturing a room')]),
  ],
  'lighting-principles': [
    group('Lecture', [node('lectures/introduction-to-cameras-lighting-and-rendering', 'Introduction to Cameras, Lighting, and Rendering')]),
    group('Exercises', [node('exercises/lighting-and-rendering-the-airline-chair', 'Lighting and Rendering the Airline Chair')]),
  ],
  'camera-composition': [
    group('Lecture', [node('lectures/introduction-to-cameras-lighting-and-rendering', 'Introduction to Cameras, Lighting, and Rendering')]),
  ],
  'rendering-techniques': [
    group('Lecture', [node('lectures/introduction-to-cameras-lighting-and-rendering', 'Introduction to Cameras, Lighting, and Rendering')]),
    group('Exercises', [node('exercises/lighting-and-rendering-the-airline-chair', 'Lighting and Rendering the Airline Chair'), node('exercises/rendering-a-room', 'Rendering a room')]),
  ],
}
for (const [l, outline] of Object.entries(lessonOutlines)) {
  edit(`lessons/${l}`, { set: { outline } })
}

}

log('Done.')
