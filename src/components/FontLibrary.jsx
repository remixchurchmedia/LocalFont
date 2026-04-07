import { useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { Heart } from 'lucide-react'
import FontModal from './FontModal'
import { useFavorites } from '../utils/useFavorites'

const SAMPLE_TEXT = 'The quick brown fox jumps over the lazy dog'

export default function FontLibrary({
  fonts,
  categories,
  activeCategory,
  onCategoryChange,
  searchQuery,
  onSearchChange,
  categoryFontCounts,
}) {
  const [selectedFont, setSelectedFont] = useState(null)
  const [cardView, setCardView] = useState('letters') // 'letters' | 'sample'
  const { isFavorite, toggleFavorite } = useFavorites()

  return (
    <div className="font-library">
      <div className="library-header">
        <h2 className="section-title">Font Library</h2>

        <div className="library-controls">
          <div className="search-box">
            <svg className="search-icon" width="14" height="14" viewBox="0 0 14 14" fill="none">
              <circle cx="6" cy="6" r="4.5" stroke="currentColor" strokeWidth="1.5"/>
              <path d="M9.5 9.5L13 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
            <input
              type="text"
              className="search-input"
              placeholder="Search fonts..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
            />
            {searchQuery && (
              <button className="search-clear" onClick={() => onSearchChange('')}>
                <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                  <path d="M2 2l6 6M8 2L2 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </button>
            )}
          </div>

          <div className="library-right-controls">
            <div className="view-toggle">
              <button
                className={`view-toggle-btn${cardView === 'letters' ? ' active' : ''}`}
                onClick={() => setCardView('letters')}
                title="Show letters"
              >
                Aa
              </button>
              <button
                className={`view-toggle-btn${cardView === 'sample' ? ' active' : ''}`}
                onClick={() => setCardView('sample')}
                title="Show sample text"
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M2 3.5h10M2 7h7M2 10.5h9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
                </svg>
              </button>
            </div>

            <div className="category-tabs">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  className={`cat-tab ${activeCategory === cat.id ? 'active' : ''}`}
                  onClick={() => onCategoryChange(cat.id)}
                >
                  <span className="cat-label">{cat.label}</span>
                  <span className="cat-count">{categoryFontCounts[cat.id] || 0}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className={`font-grid${cardView === 'sample' ? ' font-grid-sample' : ''}`}>
        <AnimatePresence mode="popLayout">
          {fonts.map((font) => (
            <motion.div
              key={font.family}
              className="font-card"
              layout
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: 0.2 } }}
              exit={{ opacity: 0, transition: { duration: 0.1 } }}
              onClick={() => setSelectedFont(font)}
            >
              <button
                className={`fav-btn${isFavorite(font.family) ? ' active' : ''}`}
                onClick={(e) => {
                  e.stopPropagation()
                  toggleFavorite(font.family)
                }}
                title={isFavorite(font.family) ? 'Remove from favorites' : 'Add to favorites'}
                aria-label="Toggle favorite"
              >
                <Heart size={14} fill={isFavorite(font.family) ? 'currentColor' : 'none'} />
              </button>
              <div className="font-card-specimen">
                {cardView === 'letters' ? (
                  <span
                    className="font-specimen-text"
                    style={{ fontFamily: `"${font.family}", ${font.category}` }}
                  >
                    Aa
                  </span>
                ) : (
                  <span
                    className="font-specimen-sample"
                    style={{ fontFamily: `"${font.family}", ${font.category}` }}
                  >
                    {SAMPLE_TEXT}
                  </span>
                )}
              </div>
              <div className="font-card-info">
                <span className="font-card-name">{font.family}</span>
                <span className="font-card-meta">
                  <span className="font-card-cat">{font.category}</span>
                  {font.variants.length > 1 && (
                    <span className="font-card-variants">
                      {font.variants.length} styles
                    </span>
                  )}
                </span>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {fonts.length === 0 && (
          <div className="no-results">
            <p>No fonts match your search.</p>
          </div>
        )}
      </div>

      <AnimatePresence>
        {selectedFont && (
          <FontModal font={selectedFont} onClose={() => setSelectedFont(null)} />
        )}
      </AnimatePresence>
    </div>
  )
}
