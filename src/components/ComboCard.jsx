const LockIcon = () => (
  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
    <rect x="1.5" y="5.5" width="9" height="5.5" rx="1.2" stroke="currentColor" strokeWidth="1.3"/>
    <path d="M3.5 5.5V3.5a2.5 2.5 0 1 1 5 0v2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
  </svg>
)

const CARD_ACCENTS = [
  { bg: '#F7F3EE', border: '#E8E0D4' },
  { bg: '#F3F1F7', border: '#DDD8EA' },
  { bg: '#EEF5F3', border: '#D4E8E0' },
  { bg: '#F7F1EE', border: '#EADDD4' },
  { bg: '#F1F3F7', border: '#D8DDEA' },
  { bg: '#F5F3EE', border: '#E4E0D4' },
]

export default function ComboCard({
  combo,
  sampleText,
  index,
  onLockHeading,
  onLockBody,
}) {
  const accent = CARD_ACCENTS[index % CARD_ACCENTS.length]

  return (
    <div
      className="combo-card"
      style={{ '--card-bg': accent.bg, '--card-border': accent.border }}
    >
      <div className="combo-card-inner">
        <div className="combo-preview">
          <h3
            className="combo-heading-text"
            style={{ fontFamily: `"${combo.heading.family}", ${combo.heading.category}` }}
          >
            {sampleText.heading}
          </h3>
          <p
            className="combo-body-text"
            style={{ fontFamily: `"${combo.body.family}", ${combo.body.category}` }}
          >
            {sampleText.body}
          </p>
        </div>

        <div className="combo-info">
          <div className="combo-font-pair">
            <div className="combo-font-label">
              <span className="combo-role">H</span>
              <span className="combo-font-name">{combo.heading.family}</span>
              <button
                className="lock-btn"
                onClick={(e) => { e.stopPropagation(); onLockHeading(combo.heading) }}
                title={`Lock ${combo.heading.family} as heading`}
              >
                <LockIcon />
              </button>
            </div>
            <div className="combo-font-divider" />
            <div className="combo-font-label">
              <span className="combo-role">B</span>
              <span className="combo-font-name">{combo.body.family}</span>
              <button
                className="lock-btn"
                onClick={(e) => { e.stopPropagation(); onLockBody(combo.body) }}
                title={`Lock ${combo.body.family} as body`}
              >
                <LockIcon />
              </button>
            </div>
          </div>
          <span className="combo-badge">{combo.label}</span>
        </div>
      </div>
    </div>
  )
}
