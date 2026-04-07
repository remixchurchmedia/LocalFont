import { useState, useEffect, useRef } from 'react'
import { Copy, MoreHorizontal, Minus, Plus, Heart } from 'lucide-react'
import { useFavorites } from '../utils/useFavorites'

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

function StepperRow({ label, value, min, max, step, onChange, display }) {
  return (
    <div className="stepper-row">
      <span className="stepper-label">{label}</span>
      <div className="stepper-controls">
        <button
          className="stepper-btn"
          onClick={() => onChange(Math.max(min, +(value - step).toFixed(2)))}
        >
          <Minus size={12} />
        </button>
        <input
          type="range"
          className="stepper-range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
        />
        <button
          className="stepper-btn"
          onClick={() => onChange(Math.min(max, +(value + step).toFixed(2)))}
        >
          <Plus size={12} />
        </button>
        <span className="stepper-value">{display ? display(value) : value}</span>
      </div>
    </div>
  )
}

function WeightMenu({ value, onChange, weights }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (!open) return
    const onClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [open])

  const currentLabel = WEIGHT_LABELS[value] || value

  return (
    <div className="weight-menu" ref={ref}>
      <button
        className="weight-trigger"
        onClick={() => setOpen(o => !o)}
      >
        <span>{currentLabel}</span>
        <svg width="8" height="5" viewBox="0 0 8 5" fill="none">
          <path d="M1 1l3 3 3-3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>
      {open && (
        <div className="weight-popover">
          {weights.map(w => (
            <button
              key={w}
              className={`weight-option${value === w ? ' active' : ''}`}
              onClick={() => { onChange(w); setOpen(false) }}
            >
              {WEIGHT_LABELS[w] || w}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function SettingsMenu({
  size, onSizeChange, sizeMin, sizeMax, sizeDefault,
  lineHeight, onLineHeightChange, lhMin, lhMax, lhDefault,
  tracking, onTrackingChange, trackingDefault,
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (!open) return
    const onClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [open])

  return (
    <div className="settings-menu" ref={ref}>
      <button
        className="specimen-btn"
        onClick={() => setOpen(o => !o)}
        title="Type settings"
      >
        <MoreHorizontal size={14} />
      </button>
      {open && (
        <div className="settings-popover">
          <StepperRow
            label="Font size"
            value={size}
            min={sizeMin}
            max={sizeMax}
            step={1}
            onChange={onSizeChange}
            display={(v) => `${v}px`}
          />
          <StepperRow
            label="Line height"
            value={lineHeight}
            min={lhMin}
            max={lhMax}
            step={0.05}
            onChange={onLineHeightChange}
            display={(v) => v.toFixed(2)}
          />
          <StepperRow
            label="Letter spacing"
            value={tracking}
            min={-25}
            max={25}
            step={0.5}
            onChange={onTrackingChange}
            display={(v) => `${v > 0 ? '+' : ''}${v}`}
          />
          <button
            className="settings-reset"
            onClick={() => {
              onSizeChange(sizeDefault)
              onLineHeightChange(lhDefault)
              onTrackingChange(trackingDefault)
            }}
          >
            Reset to defaults
          </button>
        </div>
      )}
    </div>
  )
}

export default function ComboViewer({
  headingFont,
  bodyFont,
  headingWeight,
  bodyWeight,
  onHeadingWeightChange,
  onBodyWeightChange,
  headingLineHeight,
  bodyLineHeight,
  onHeadingLineHeightChange,
  onBodyLineHeightChange,
  headingTracking,
  bodyTracking,
  onHeadingTrackingChange,
  onBodyTrackingChange,
  headingSize,
  bodySize,
  onHeadingSizeChange,
  onBodySizeChange,
  sampleText,
  onRollHeading,
  onRollBody,
  onRollBoth,
  rollingHeading,
  rollingBody,
}) {
  const [copied, setCopied] = useState(null)
  const { isFavorite, toggleFavorite } = useFavorites()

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
          Randomize All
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
          <SettingsMenu
            size={headingSize}
            onSizeChange={onHeadingSizeChange}
            sizeMin={32}
            sizeMax={120}
            sizeDefault={72}
            lineHeight={headingLineHeight}
            onLineHeightChange={onHeadingLineHeightChange}
            lhMin={0.8}
            lhMax={1.6}
            lhDefault={1.0}
            tracking={headingTracking}
            onTrackingChange={onHeadingTrackingChange}
            trackingDefault={0}
          />
          <button
            className={`specimen-btn specimen-fav${isFavorite(headingFont.family) ? ' active' : ''}`}
            onClick={() => toggleFavorite(headingFont.family)}
            title={isFavorite(headingFont.family) ? 'Remove from favorites' : 'Add to favorites'}
            aria-label="Toggle favorite"
          >
            <Heart size={13} fill={isFavorite(headingFont.family) ? 'currentColor' : 'none'} />
          </button>
          <WeightMenu
            value={headingWeight}
            onChange={onHeadingWeightChange}
            weights={headingWeights}
          />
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
              fontSize: `${headingSize}px`,
              lineHeight: headingLineHeight,
              letterSpacing: `${headingTracking / 100}em`,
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
              fontSize: `${bodySize}px`,
              lineHeight: bodyLineHeight,
              letterSpacing: `${bodyTracking / 100}em`,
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
          <SettingsMenu
            size={bodySize}
            onSizeChange={onBodySizeChange}
            sizeMin={12}
            sizeMax={32}
            sizeDefault={18}
            lineHeight={bodyLineHeight}
            onLineHeightChange={onBodyLineHeightChange}
            lhMin={1.2}
            lhMax={2.2}
            lhDefault={1.7}
            tracking={bodyTracking}
            onTrackingChange={onBodyTrackingChange}
            trackingDefault={0}
          />
          <button
            className={`specimen-btn specimen-fav${isFavorite(bodyFont.family) ? ' active' : ''}`}
            onClick={() => toggleFavorite(bodyFont.family)}
            title={isFavorite(bodyFont.family) ? 'Remove from favorites' : 'Add to favorites'}
            aria-label="Toggle favorite"
          >
            <Heart size={13} fill={isFavorite(bodyFont.family) ? 'currentColor' : 'none'} />
          </button>
          <WeightMenu
            value={bodyWeight}
            onChange={onBodyWeightChange}
            weights={bodyWeights}
          />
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
