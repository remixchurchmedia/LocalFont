import { motion } from 'motion/react'

export default function LoadingScreen() {
  return (
    <motion.div
      className="loading-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="loading-content">
        <div className="loading-letters">
          {['A', 'a', 'B', 'b'].map((letter, i) => (
            <motion.span
              key={i}
              className="loading-letter"
              initial={{ opacity: 0.2, y: 10 }}
              animate={{ opacity: [0.2, 1, 0.2], y: [10, 0, 10] }}
              transition={{
                duration: 1.2,
                repeat: Infinity,
                delay: i * 0.15,
                ease: 'easeInOut',
              }}
            >
              {letter}
            </motion.span>
          ))}
        </div>
        <p className="loading-text">Scanning your font library...</p>
      </div>
    </motion.div>
  )
}
