// Font classification heuristics based on font family name patterns
const MONO_PATTERNS = /mono|courier|consolas|menlo|monaco|andale|source\s?code|fira\s?code|jetbrains|cascadia|sf\s?mono|dm\s?mono|ibm\s?plex\s?mono|space\s?mono|overpass\s?mono|ubuntu\s?mono|inconsolata|hack|iosevka|recursive|geist\s?mono|commit/i

const HANDWRITING_PATTERNS = /handwrit|savoye|noteworthy|chalkduster|kristen|bradley\s?hand|segoe\s?script|lucida\s?handwriting|dancing\s?script|pacifico|great\s?vibes|satisfy|sacramento|allura|tangerine|alex\s?brush|kaushan|yellowtail|cookie|caveat|indie\s?flower|patrick\s?hand|architects\s?daughter|permanent\s?marker|shadows\s?into|reenie|amatic|homemade|just\s?another|coming\s?soon|gloria|cedarville|la\s?belle|waiting/i

const SCRIPT_PATTERNS = /\bscript\b|cursive|calligraph|zapfino|apple\s?chancery|snell|edwardian|palace|vladimir|vivaldi|rage|freestyle|segoe\s?print|mistral|lucida\s?calligraphy|lobster|playball|italianno|mr\s?dafoe|rouge|marck|herr\s?von|petit\s?formal|pinyon|ruthie|lavishly/i

const DISPLAY_PATTERNS = /\bdisplay\b|poster|headline|impact|stencil|tuscan|decorative|ornament|titling|banner|sign|copperplate|papyrus|phosphate|herculanum|trattatello|luminari|academy\s?engraved|engraved|broadway|showcard|castellar|magneto|playbill|rosewood|juniper|mesquite|birch|blackoak|lithos|trajan|desdemona|harrington|algerian|bauhaus|jokerman|onyx|parchment|ravie|niagara|chiller|curlz|forte|gigi|juice|kunstler|magneto|palace|pristina|rockwell\s?extra|wide\s?latin/i

const CONDENSED_PATTERNS = /condensed|compressed|narrow|compact/i
const WIDE_PATTERNS = /wide|extended|expanded/i
const HEAVY_PATTERNS = /\bblack\b|\bheavy\b|\bultra\b(?!\s*light)/i

const SERIF_PATTERNS = /\bserif\b|times|georgia|garamond|palatino|baskerville|bodoni|didot|caslon|cambria|cochin|minion|sabon|goudy|bembo|perpetua|rockwell|clarendon|century(?!\s*gothic)|book\s?man|hoefler|charter|constantia|literata|source\s?serif|noto\s?serif|pt\s?serif|libre\s?baskerville|merriweather|lora|playfair|cormorant|crimson|eczar|spectral|newsreader|bitter|cardo|vollkorn|gelasio|zilla|superclarendon|iowan|athelas|lyon|canela|publico|freight|kepler|warnock|adobe\s?caslon|adobe\s?garamond|sitka|sylfaen|new\s?york/i

const SANS_PATTERNS = /\bsans\b|arial|helvetica|verdana|tahoma|trebuchet|segoe\s?ui|roboto|calibri|futura|avenir|gill|franklin|frutiger|univers|akzidenz|trade\s?gothic|optima|lucida\s?grande|myriad|open\s?sans|lato|nunito|montserrat|raleway|poppins|inter|dm\s?sans|manrope|outfit|sora|lexend|figtree|geist(?!\s*mono)|plus\s?jakarta|red\s?hat|be\s?vietnam|albert|urbanist|instrument|satoshi|switzer|cabinet|clash|supreme|synonym|chillax|ranade|erode|sf\s?pro|sf\s?compact|bahnschrift|candara|corbel|century\s?gothic|tw\s?cen|eras|haettenschweiler|agency|berlin|seravek/i

// Use canvas measurement to detect serif vs sans-serif for unknown fonts
let _serifBaseline = null
let _sansBaseline = null

function measureSerif(fontFamily) {
  if (typeof document === 'undefined') return null
  try {
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    const testStr = 'Il1|' // characters that differ most between serif/sans
    const size = '72px'

    if (!_serifBaseline) {
      ctx.font = `${size} serif`
      _serifBaseline = ctx.measureText(testStr).width
      ctx.font = `${size} sans-serif`
      _sansBaseline = ctx.measureText(testStr).width
    }

    ctx.font = `${size} "${fontFamily}", serif`
    const withSerif = ctx.measureText(testStr).width
    ctx.font = `${size} "${fontFamily}", sans-serif`
    const withSans = ctx.measureText(testStr).width

    // If the font renders the same with both fallbacks, it's installed
    // Compare which fallback it's closer to
    const serifDiff = Math.abs(withSerif - _serifBaseline)
    const sansDiff = Math.abs(withSans - _sansBaseline)

    // If it matches neither baseline closely, it's a real font
    // Use the fallback distance to guess category
    if (serifDiff < sansDiff) return 'serif'
    return 'sans-serif'
  } catch {
    return null
  }
}

export function classifyFont(fontFamily) {
  const name = fontFamily.toLowerCase()

  // Order matters: most specific first
  if (MONO_PATTERNS.test(name)) return 'monospace'
  if (HANDWRITING_PATTERNS.test(name)) return 'handwriting'
  if (SCRIPT_PATTERNS.test(name)) return 'handwriting'

  // Display detection: explicit display names, or heavy/condensed/wide variants
  if (DISPLAY_PATTERNS.test(name)) return 'display'
  if (CONDENSED_PATTERNS.test(name)) return 'display'
  if (WIDE_PATTERNS.test(name)) return 'display'
  if (HEAVY_PATTERNS.test(name)) return 'display'

  if (SERIF_PATTERNS.test(name)) return 'serif'
  if (SANS_PATTERNS.test(name)) return 'sans-serif'

  // Fallback: use canvas measurement to detect serif vs sans
  const measured = measureSerif(fontFamily)
  if (measured) return measured

  return 'sans-serif'
}

export function classifyFontWeight(fontName, fontStyle) {
  // Check both fullName and style fields — the API often puts weight in style
  // Also handle postScript-style names like "GillSans-SemiBold"
  const text = `${fontName} ${fontStyle || ''}`.toLowerCase().replace(/[-_]/g, ' ')
  if (/thin|hairline/i.test(text)) return 100
  if (/extra\s?light|ultra\s?light/i.test(text)) return 200
  if (/light/i.test(text)) return 300
  if (/medium/i.test(text)) return 500
  if (/semi\s?bold|demi\s?bold/i.test(text)) return 600
  if (/extra\s?bold|ultra\s?bold/i.test(text)) return 800
  if (/bold/i.test(text)) return 700
  if (/black|heavy/i.test(text)) return 900
  return 400
}

export function isItalic(fontName) {
  return /italic|oblique|slanted/i.test(fontName)
}

// Deduplicate font families from the full font list
export function deduplicateFonts(fonts) {
  const familyMap = new Map()

  for (const font of fonts) {
    const family = font.family
    if (!familyMap.has(family)) {
      familyMap.set(family, {
        family,
        fullName: font.fullName,
        style: font.style || '',
        category: classifyFont(family),
        variants: [],
      })
    }
    familyMap.get(family).variants.push({
      fullName: font.fullName,
      style: font.style,
      weight: classifyFontWeight(font.fullName, font.style),
      italic: isItalic(`${font.fullName} ${font.style || ''}`),
    })
  }

  return Array.from(familyMap.values()).sort((a, b) =>
    a.family.localeCompare(b.family)
  )
}

// Local Font Access API with fallback
export async function loadSystemFonts() {
  // Check for Local Font Access API
  if ('queryLocalFonts' in window) {
    try {
      const fonts = await window.queryLocalFonts()
      if (fonts.length > 0) {
        return deduplicateFonts(fonts)
      }
      // API returned empty — fall through to canvas detection
    } catch (err) {
      console.warn('Font access denied or failed:', err)
    }
  }

  // Fallback: detect common system fonts via canvas measurement
  return detectFontsViaCanvas()
}

function detectFontsViaCanvas() {
  const testFonts = [
    // macOS
    'SF Pro', 'SF Pro Display', 'SF Pro Text', 'SF Pro Rounded',
    'SF Mono', 'SF Compact', 'New York',
    'Helvetica Neue', 'Helvetica', 'Arial', 'Times New Roman',
    'Georgia', 'Verdana', 'Trebuchet MS', 'Courier New',
    'Palatino', 'Garamond', 'Baskerville', 'Didot', 'Bodoni 72',
    'Futura', 'Gill Sans', 'Optima', 'Copperplate',
    'American Typewriter', 'Rockwell', 'Cochin', 'Hoefler Text',
    'Avenir', 'Avenir Next', 'Avenir Next Condensed',
    'Menlo', 'Monaco', 'Andale Mono',
    'Apple Chancery', 'Zapfino', 'Brush Script MT',
    'Chalkduster', 'Marker Felt', 'Noteworthy',
    'Luminari', 'Herculanum', 'Phosphate',
    'Academy Engraved LET', 'Snell Roundhand',
    'Savoye LET', 'Trattatello',
    'Charter', 'Iowan Old Style', 'Seravek', 'Superclarendon',
    'Athelas', 'Canela', 'Publico',
    // Windows
    'Segoe UI', 'Segoe UI Variable', 'Consolas', 'Cambria',
    'Calibri', 'Candara', 'Constantia', 'Corbel',
    'Tahoma', 'Lucida Console', 'Lucida Sans Unicode',
    'Franklin Gothic Medium', 'Century Gothic', 'Sitka',
    'Bahnschrift', 'Cascadia Code', 'Cascadia Mono',
    // Cross-platform
    'Impact', 'Comic Sans MS', 'Lucida Grande',
    'Book Antiqua', 'Bookman Old Style',
    // Common installed
    'Fira Code', 'JetBrains Mono', 'Source Code Pro',
    'Roboto', 'Open Sans', 'Lato', 'Montserrat', 'Raleway',
    'Poppins', 'Inter', 'Nunito', 'DM Sans',
    'Playfair Display', 'Merriweather', 'Lora',
    'Ubuntu', 'Ubuntu Mono',
    'IBM Plex Sans', 'IBM Plex Serif', 'IBM Plex Mono',
  ]

  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  const testString = 'mmmmmmmmmmlli10OQ@#'
  const testSize = '72px'
  const baseFonts = ['monospace', 'sans-serif', 'serif']

  // Get baseline widths
  const baseWidths = {}
  for (const base of baseFonts) {
    ctx.font = `${testSize} ${base}`
    baseWidths[base] = ctx.measureText(testString).width
  }

  const detected = []

  for (const font of testFonts) {
    let isAvailable = false
    for (const base of baseFonts) {
      ctx.font = `${testSize} "${font}", ${base}`
      const width = ctx.measureText(testString).width
      if (width !== baseWidths[base]) {
        isAvailable = true
        break
      }
    }
    if (isAvailable) {
      detected.push({
        family: font,
        fullName: font,
        style: 'Regular',
      })
    }
  }

  // If canvas detection finds very few fonts, add guaranteed web-safe fonts
  if (detected.length < 5) {
    const webSafe = [
      { family: 'Georgia', fullName: 'Georgia', style: 'Regular' },
      { family: 'Times New Roman', fullName: 'Times New Roman', style: 'Regular' },
      { family: 'Palatino', fullName: 'Palatino', style: 'Regular' },
      { family: 'Garamond', fullName: 'Garamond', style: 'Regular' },
      { family: 'Arial', fullName: 'Arial', style: 'Regular' },
      { family: 'Helvetica', fullName: 'Helvetica', style: 'Regular' },
      { family: 'Verdana', fullName: 'Verdana', style: 'Regular' },
      { family: 'Trebuchet MS', fullName: 'Trebuchet MS', style: 'Regular' },
      { family: 'Tahoma', fullName: 'Tahoma', style: 'Regular' },
      { family: 'Courier New', fullName: 'Courier New', style: 'Regular' },
      { family: 'Impact', fullName: 'Impact', style: 'Regular' },
      { family: 'Comic Sans MS', fullName: 'Comic Sans MS', style: 'Regular' },
      { family: 'Lucida Console', fullName: 'Lucida Console', style: 'Regular' },
      { family: 'Brush Script MT', fullName: 'Brush Script MT', style: 'Regular' },
      { family: 'Copperplate', fullName: 'Copperplate', style: 'Regular' },
      { family: 'Futura', fullName: 'Futura', style: 'Regular' },
      { family: 'Rockwell', fullName: 'Rockwell', style: 'Regular' },
      { family: 'Optima', fullName: 'Optima', style: 'Regular' },
      { family: 'Didot', fullName: 'Didot', style: 'Regular' },
      { family: 'American Typewriter', fullName: 'American Typewriter', style: 'Regular' },
      { family: 'Baskerville', fullName: 'Baskerville', style: 'Regular' },
      { family: 'Gill Sans', fullName: 'Gill Sans', style: 'Regular' },
      { family: 'Avenir', fullName: 'Avenir', style: 'Regular' },
      { family: 'Avenir Next', fullName: 'Avenir Next', style: 'Regular' },
      { family: 'Menlo', fullName: 'Menlo', style: 'Regular' },
      { family: 'Monaco', fullName: 'Monaco', style: 'Regular' },
    ]
    const existingFamilies = new Set(detected.map(d => d.family))
    for (const font of webSafe) {
      if (!existingFamilies.has(font.family)) {
        detected.push(font)
      }
    }
  }

  return deduplicateFonts(detected)
}

export const CATEGORIES = [
  { id: 'all', label: 'All', icon: '~' },
  { id: 'serif', label: 'Serif', icon: 'Aa' },
  { id: 'sans-serif', label: 'Sans', icon: 'Aa' },
  { id: 'monospace', label: 'Mono', icon: '</>' },
  { id: 'display', label: 'Display', icon: 'A!' },
  { id: 'handwriting', label: 'Script', icon: 'Aa' },
]
