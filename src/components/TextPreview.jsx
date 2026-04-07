import { useState, useMemo } from 'react'
import { AnimatePresence } from 'motion/react'
import { Minus, Plus, Heart } from 'lucide-react'
import FontModal from './FontModal'
import { useFavorites } from '../utils/useFavorites'

const DEFAULT_TEXT = 'The quick brown fox jumps over the lazy dog'

export default function TextPreview({ fonts, categories }) {
  const [customText, setCustomText] = useState('')
  const [selectedFont, setSelectedFont] = useState(null)
  const [fontSize, setFontSize] = useState(36)
  const [activeCategory, setActiveCategory] = useState('all')
  const { isFavorite, toggleFavorite } = useFavorites()
  const displayText = customText || DEFAULT_TEXT

  const filteredFonts = useMemo(() => {
    if (activeCategory === 'all') return fonts
    return fonts.filter(f => f.category === activeCategory)
  }, [fonts, activeCategory])

  const categoryCounts = useMemo(() => {
    return categories.reduce((acc, cat) => {
      acc[cat.id] = cat.id === 'all'
        ? fonts.length
        : fonts.filter(f => f.category === cat.id).length
      return acc
    }, {})
  }, [fonts, categories])

  return (
    <div className="text-preview">
      <div className="text-preview-header">
        <input
          type="text"
          className="text-preview-input"
          placeholder="Type something..."
          value={customText}
          onChange={(e) => setCustomText(e.target.value)}
        />
        {customText && (
          <button className="text-preview-clear" onClick={() => setCustomText('')}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M3 3l8 8M11 3L3 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </button>
        )}
      </div>

      <div className="text-preview-toolbar">
        <div className="size-slider">
          <button
            className="size-btn"
            onClick={() => setFontSize(s => Math.max(14, s - 4))}
          >
            <Minus size={14} />
          </button>
          <input
            type="range"
            className="size-range"
            min="14"
            max="72"
            value={fontSize}
            onChange={(e) => setFontSize(Number(e.target.value))}
          />
          <button
            className="size-btn"
            onClick={() => setFontSize(s => Math.min(72, s + 4))}
          >
            <Plus size={14} />
          </button>
          <span className="size-label">{fontSize}px</span>
        </div>

        <div className="category-tabs">
          {categories.map((cat) => (
            <button
              key={cat.id}
              className={`cat-tab ${activeCategory === cat.id ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat.id)}
            >
              <span className="cat-label">{cat.label}</span>
              <span className="cat-count">{categoryCounts[cat.id] || 0}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="text-preview-list">
        {filteredFonts.map((font) => (
          <div
            key={font.family}
            className="text-preview-row"
            onClick={() => setSelectedFont(font)}
          >
            <div className="text-preview-meta">
              <span className="text-preview-name">{font.family}</span>
              <span className="text-preview-cat">{font.category}</span>
              <button
                className={`text-preview-fav${isFavorite(font.family) ? ' active' : ''}`}
                onClick={(e) => {
                  e.stopPropagation()
                  toggleFavorite(font.family)
                }}
                title={isFavorite(font.family) ? 'Remove from favorites' : 'Add to favorites'}
                aria-label="Toggle favorite"
              >
                <Heart size={13} fill={isFavorite(font.family) ? 'currentColor' : 'none'} />
              </button>
            </div>
            <p
              className="text-preview-text"
              style={{
                fontFamily: `"${font.family}", ${font.category}`,
                fontSize: `${fontSize}px`,
              }}
            >
              {displayText}
            </p>
          </div>
        ))}
      </div>

      <AnimatePresence>
        {selectedFont && (
          <FontModal font={selectedFont} onClose={() => setSelectedFont(null)} />
        )}
      </AnimatePresence>
    </div>
  )
}
