// Font pairing rules — which categories pair well
const PAIRING_RULES = [
  { heading: 'serif', body: 'sans-serif', weight: 5, label: 'Classic' },
  { heading: 'sans-serif', body: 'serif', weight: 4, label: 'Modern' },
  { heading: 'display', body: 'sans-serif', weight: 4, label: 'Bold' },
  { heading: 'display', body: 'serif', weight: 3, label: 'Editorial' },
  { heading: 'serif', body: 'serif', weight: 2, label: 'Traditional' },
  { heading: 'sans-serif', body: 'sans-serif', weight: 3, label: 'Clean' },
  { heading: 'serif', body: 'monospace', weight: 2, label: 'Technical' },
  { heading: 'sans-serif', body: 'monospace', weight: 3, label: 'Developer' },
  { heading: 'display', body: 'monospace', weight: 2, label: 'Creative' },
  { heading: 'handwriting', body: 'sans-serif', weight: 2, label: 'Casual' },
  { heading: 'handwriting', body: 'serif', weight: 1, label: 'Whimsical' },
]

// Contrast scoring — fonts should be different enough to create visual hierarchy
function contrastScore(headingFont, bodyFont) {
  if (headingFont.family === bodyFont.family) return 0

  let score = 1

  // Different categories = more contrast
  if (headingFont.category !== bodyFont.category) score += 3

  // Name similarity penalty (same foundry/family often too similar)
  const h = headingFont.family.toLowerCase()
  const b = bodyFont.family.toLowerCase()
  const hWords = h.split(/\s+/)
  const bWords = b.split(/\s+/)
  const sharedWords = hWords.filter(w => bWords.includes(w) && w.length > 2)
  if (sharedWords.length > 0) score -= 2

  return Math.max(score, 0)
}

// Generate recommended font combinations from user's fonts
export function generateCombinations(fonts, count = 20) {
  if (fonts.length < 2) return []

  const combos = []
  const fontsByCategory = {}

  for (const font of fonts) {
    if (!fontsByCategory[font.category]) {
      fontsByCategory[font.category] = []
    }
    fontsByCategory[font.category].push(font)
  }

  // Generate combos based on pairing rules
  for (const rule of PAIRING_RULES) {
    const headings = fontsByCategory[rule.heading] || []
    const bodies = fontsByCategory[rule.body] || []

    for (const heading of headings) {
      for (const body of bodies) {
        const contrast = contrastScore(heading, body)
        if (contrast <= 0) continue

        combos.push({
          heading,
          body,
          score: contrast * rule.weight,
          label: rule.label,
          id: `${heading.family}--${body.family}`,
        })
      }
    }
  }

  // Sort by score descending, take top results
  combos.sort((a, b) => b.score - a.score)

  // Deduplicate and limit
  const seen = new Set()
  const unique = []
  for (const combo of combos) {
    if (!seen.has(combo.id) && unique.length < count * 3) {
      seen.add(combo.id)
      unique.push(combo)
    }
  }

  return unique
}

// Get a random combination from the pool
export function getRandomCombo(combos) {
  if (combos.length === 0) return null
  // Weight toward higher-scored combos but keep it random
  const topHalf = combos.slice(0, Math.max(Math.ceil(combos.length * 0.6), 5))
  return topHalf[Math.floor(Math.random() * topHalf.length)]
}

// Build available style options based on user's actual fonts
export function getAvailableStyles(fonts) {
  const categories = new Set(fonts.map(f => f.category))

  const available = [{ id: 'all', label: 'All' }]
  const seen = new Set()

  for (const rule of PAIRING_RULES) {
    if (seen.has(rule.label)) continue
    if (categories.has(rule.heading) && categories.has(rule.body)) {
      available.push({ id: rule.label.toLowerCase(), label: rule.label })
      seen.add(rule.label)
    }
  }

  return available
}

// Generate a set of random combos for the "roll" feature
export function rollCombos(fonts, count = 6, style = 'all') {
  if (fonts.length < 2) return []

  let allCombos = generateCombinations(fonts, 100)

  // Filter by style if not "all"
  if (style !== 'all') {
    allCombos = allCombos.filter(c => c.label.toLowerCase() === style)
  }

  if (allCombos.length === 0) return []

  // Fisher-Yates shuffle
  const shuffled = [...allCombos]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }

  return shuffled.slice(0, count)
}

// Preset sample texts for previewing
export const SAMPLE_TEXTS = {
  heading: [
    'The quick brown fox jumps over the lazy dog',
    'Design is thinking made visual and felt',
    'Good design is as little design as possible',
    'Perfection is achieved when there is nothing left to take away',
    'The details are not the details, they make the design',
    'Simplicity is the ultimate form of sophistication',
    'White space is to be regarded as an active element',
    'Typography is what language looks like when you see it',
    'A designer knows they have achieved perfection not when there is nothing left to add',
    'The space between the notes is as important as the notes themselves',
  ],
  body: [
    'Good typography establishes a visual hierarchy, provides a graphic balance to the page, and sets the overall tone of a product. It makes the experience of reading effortless and pleasurable.',
  ],
}

export function getRandomSampleText() {
  return {
    heading: SAMPLE_TEXTS.heading[Math.floor(Math.random() * SAMPLE_TEXTS.heading.length)],
    body: SAMPLE_TEXTS.body[Math.floor(Math.random() * SAMPLE_TEXTS.body.length)],
  }
}
