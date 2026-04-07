import { useState } from 'react'
import { motion } from 'motion/react'
import { Heart } from 'lucide-react'
import { useFavorites } from '../utils/useFavorites'

const WEIGHT_LABELS = {
  100: 'Thin', 200: 'ExtraLight', 300: 'Light', 400: 'Regular',
  500: 'Medium', 600: 'SemiBold', 700: 'Bold', 800: 'ExtraBold', 900: 'Black',
}

const BODY_TEXT = 'Good typography establishes a visual hierarchy, provides a graphic balance to the page, and sets the overall tone of a product. It makes the experience of reading effortless and pleasurable.'

export default function FontModal({ font, onClose }) {
  const [weight, setWeight] = useState(400)
  const weights = [...new Set(font.variants.map(v => v.weight))].sort((a, b) => a - b)
  const { isFavorite, toggleFavorite } = useFavorites()
  const fav = isFavorite(font.family)

  return (
    <motion.div
      className="modal-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onClose}
    >
      <motion.div
        className="modal-content"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 8 }}
        transition={{ duration: 0.25 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div className="modal-title-area">
            <h3 className="modal-font-name">{font.family}</h3>
            <span className="modal-font-cat">{font.category}</span>
            {font.variants.length > 1 && (
              <span className="modal-font-variants">{font.variants.length} styles</span>
            )}
          </div>
          <button
            className={`modal-fav${fav ? ' active' : ''}`}
            onClick={() => toggleFavorite(font.family)}
            title={fav ? 'Remove from favorites' : 'Add to favorites'}
          >
            <Heart size={16} fill={fav ? 'currentColor' : 'none'} />
          </button>
          <button className="modal-close" onClick={onClose}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M4 4l8 8M12 4L4 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </button>
        </div>

        <div className="modal-specimen-preview">
          <h2
            className="modal-heading-preview"
            style={{ fontFamily: `"${font.family}", ${font.category}`, fontWeight: weight }}
          >
            The quick brown fox jumps over the lazy dog
          </h2>
          <p
            className="modal-body-preview"
            style={{ fontFamily: `"${font.family}", ${font.category}` }}
          >
            {BODY_TEXT}
          </p>
        </div>

        {weights.length > 0 && (
          <div className="modal-weights">
            {weights.map(w => (
              <button
                key={w}
                className={`modal-weight-btn${weight === w ? ' active' : ''}`}
                onClick={() => setWeight(w)}
              >
                <span
                  className="modal-weight-sample"
                  style={{ fontFamily: `"${font.family}", ${font.category}`, fontWeight: w }}
                >
                  Aa
                </span>
                <span className="modal-weight-label">{WEIGHT_LABELS[w] || w}</span>
              </button>
            ))}
          </div>
        )}
      </motion.div>
    </motion.div>
  )
}
