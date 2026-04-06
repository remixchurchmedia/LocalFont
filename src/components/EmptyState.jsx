import { motion } from 'motion/react'

export default function EmptyState({ onSync, loading }) {
  return (
    <div className="empty-state">
      <motion.div
        className="empty-hero"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="empty-type-specimen">
          <span className="specimen-letter">Aa</span>
          <motion.div
            className="specimen-dash"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ delay: 0.3, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          />
          <span className="specimen-letter specimen-letter-alt">Zz</span>
        </div>

        <h1 className="empty-title">
          A better way to browse<br />your system fonts
        </h1>

        <p className="empty-desc">
          Sync your local font library to browse, preview, and explore
          the fonts already installed on your device in a cleaner, more visual way.
        </p>

        <motion.button
          className="btn btn-primary btn-lg"
          onClick={onSync}
          disabled={loading}
          whileTap={{ scale: 0.97 }}
        >
          {loading ? (
            <>
              <span className="spinner" />
              Scanning fonts...
            </>
          ) : (
            <>
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <path d="M9 2v14M2 9h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              Sync Font Library
            </>
          )}
        </motion.button>

        <p className="empty-note">
          Uses the Local Font Access API. Your fonts stay private & never leave your device.
        </p>
      </motion.div>
    </div>
  )
}
