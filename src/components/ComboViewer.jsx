import { useState, useEffect } from 'react'
import { Copy } from 'lucide-react'

// Custom dice faces with larger dots
const DOT_LAYOUTS = [
  [[12, 12]],                                                    // 1
  [[8, 8], [16, 16]],                                            // 2
  [[8, 8], [12, 12], [16, 16]],                                  // 3
  [[8, 8], [16, 8], [8, 16], [16, 16]],                          // 4
  [[8, 8], [16, 8], [12, 12], [8, 16], [16, 16]],                // 5
  [[8, 8], [16, 8], [8, 12], [16, 12], [8, 16], [16, 16]],      // 6
]

function DiceFace({ face = 4, size = 14 }) {
  const dots = DOT_LAYOUTS[face]
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor">
      <rect x="3" y="3" width="18" height="18" rx="3" strokeWidth="2" />
      {dots.map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r="1.8" fill="currentColor" stroke="none" />
      ))}
    </svg>
  )
}

function RollingDice({ rolling, size = 14 }) {
  const [face, setFace] = useState(4)

  useEffect(() => {
    if (!rolling) return
    let i = 0
    const interval = setInterval(() => {
      setFace(Math.floor(Math.random() * 6))
      i++
      if (i >= 6) clearInterval(interval)
    }, 40)
    return () => clearInterval(interval)
  }, [rolling])

  return <DiceFace face={face} size={size} />
}

const WEIGHT_LABELS = {
  100: 'Thin',
  200: 'ExtraLight',
  300: 'Light',
  400: 'Regular',
  500: 'Medium',
  600: 'SemiBold',
  700: 'Bold',
  800: 'ExtraBold',
  900: 'Black',
}

function getWeightsForFont(font) {
  if (font.variants && font.variants.length > 0) {
    const weights = [...new Set(font.variants.map(v => v.weight))].sort((a, b) => a - b)
    if (weights.length > 0) return weights
  }
  // No variant data — only show Regular
  return [400]
}

export default function ComboViewer({
  headingFont,
  bodyFont,
  headingWeight,
  bodyWeight,
  onHeadingWeightChange,
  onBodyWeightChange,
  sampleText,
  onRollHeading,
  onRollBody,
  onRollBoth,
  rollingHeading,
  rollingBody,
}) {
  const [copied, setCopied] = useState(null)

  if (!headingFont || !bodyFont) return null

  const handleCopyName = (font, role) => {
    navigator.clipboard.writeText(font.family)
    setCopied(role)
    setTimeout(() => setCopied(null), 1500)
  }

  const headingWeights = getWeightsForFont(headingFont)
  const bodyWeights = getWeightsForFont(bodyFont)

  return (
    <div className="specimen">
      {/* Randomize button at top */}
      <div className="specimen-top">
        <button
          className="btn btn-primary roll-both-btn"
          onClick={onRollBoth}
          disabled={rollingHeading || rollingBody}
        >
          <RollingDice rolling={rollingHeading || rollingBody} size={15} />
          Randomize
        </button>
      </div>

      {/* Heading meta */}
      <div className="specimen-meta">
        <div className="specimen-font-info">
          <span className="specimen-role">Heading</span>
          <button
            className="specimen-font-name-btn"
            onClick={() => handleCopyName(headingFont, 'heading')}
            title="Copy font name"
          >
            <span className="specimen-font-name">{headingFont.family}</span>
            <span className="specimen-copy-hint">
              {copied === 'heading' ? 'Copied!' : <Copy size={12} />}
            </span>
          </button>
        </div>
        <div className="specimen-controls">
          <span className="specimen-font-cat">{headingFont.category}</span>
          <select
            className="weight-select"
            value={headingWeight}
            onChange={(e) => onHeadingWeightChange(Number(e.target.value))}
          >
            {headingWeights.map(w => (
              <option key={w} value={w}>{WEIGHT_LABELS[w] || w}</option>
            ))}
          </select>
          <button
            className="specimen-btn specimen-btn-roll"
            onClick={onRollHeading}
            disabled={rollingHeading}
            title="Roll new heading font"
          >
            <RollingDice rolling={rollingHeading} />
          </button>
        </div>
      </div>

      {/* Preview area — fixed height to prevent layout shift */}
      <div className="specimen-preview-area">
        <div className={`specimen-heading${rollingHeading ? ' fading' : ''}`}>
          <h2
            className="specimen-heading-text"
            style={{
              fontFamily: `"${headingFont.family}", ${headingFont.category}`,
              fontWeight: headingWeight,
            }}
          >
            {sampleText.heading}
          </h2>
        </div>

        <div className={`specimen-body${rollingBody ? ' fading' : ''}`}>
          <p
            className="specimen-body-text"
            style={{
              fontFamily: `"${bodyFont.family}", ${bodyFont.category}`,
              fontWeight: bodyWeight,
            }}
          >
            {sampleText.body}
          </p>
        </div>
      </div>

      {/* Body meta */}
      <div className="specimen-meta">
        <div className="specimen-font-info">
          <span className="specimen-role">Body</span>
          <button
            className="specimen-font-name-btn"
            onClick={() => handleCopyName(bodyFont, 'body')}
            title="Copy font name"
          >
            <span className="specimen-font-name">{bodyFont.family}</span>
            <span className="specimen-copy-hint">
              {copied === 'body' ? 'Copied!' : <Copy size={12} />}
            </span>
          </button>
        </div>
        <div className="specimen-controls">
          <span className="specimen-font-cat">{bodyFont.category}</span>
          <select
            className="weight-select"
            value={bodyWeight}
            onChange={(e) => onBodyWeightChange(Number(e.target.value))}
          >
            {bodyWeights.map(w => (
              <option key={w} value={w}>{WEIGHT_LABELS[w] || w}</option>
            ))}
          </select>
          <button
            className="specimen-btn specimen-btn-roll"
            onClick={onRollBody}
            disabled={rollingBody}
            title="Roll new body font"
          >
            <RollingDice rolling={rollingBody} />
          </button>
        </div>
      </div>
    </div>
  )
}
