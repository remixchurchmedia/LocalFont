import { useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { Heart } from 'lucide-react'
import FontModal from './FontModal'
import { useFavorites } from '../utils/useFavorites'

const SAMPLE_TEXT = 'The quick brown fox jumps over the lazy dog'

export default function Favorites({ fonts }) {
  const [selectedFont, setSelectedFont] = useState(null)
  const { favorites, isFavorite, toggleFavorite, clearFavorites } = useFavorites()

  const favFonts = favorites
    .map((family) => fonts.find((f) => f.family === family))
    .filter(Boolean)

  return (
    <div className="font-library">
      <div className="library-header">
        <h2 className="section-title">Favorites</h2>
        <div className="library-controls">
          <span className="font-count">{favFonts.length} saved</span>
          {favFonts.length > 0 && (
            <button className="btn btn-ghost" onClick={clearFavorites}>
              Clear all
            </button>
          )}
        </div>
      </div>

      {favFonts.length === 0 ? (
        <div className="favorites-empty">
          <Heart size={28} strokeWidth={1.5} />
          <p>No favorites yet.</p>
          <p className="favorites-empty-sub">
            Tap the heart on any font to save it here.
          </p>
        </div>
      ) : (
        <div className="font-grid">
          <AnimatePresence mode="popLayout">
            {favFonts.map((font) => (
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
                  title="Remove from favorites"
                  aria-label="Remove favorite"
                >
                  <Heart size={14} fill="currentColor" />
                </button>
                <div className="font-card-specimen">
                  <span
                    className="font-specimen-text"
                    style={{ fontFamily: `"${font.family}", ${font.category}` }}
                  >
                    Aa
                  </span>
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
        </div>
      )}

      <AnimatePresence>
        {selectedFont && (
          <FontModal font={selectedFont} onClose={() => setSelectedFont(null)} />
        )}
      </AnimatePresence>
    </div>
  )
}
