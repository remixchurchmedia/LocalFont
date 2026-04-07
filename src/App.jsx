import { useState, useCallback } from 'react'
import { loadSystemFonts, CATEGORIES } from './utils/fontDetection'
import { getRandomSampleText } from './utils/fontCombinations'
import Header from './components/Header'
import FontLibrary from './components/FontLibrary'
import ComboViewer from './components/ComboViewer'
import TextPreview from './components/TextPreview'
import Favorites from './components/Favorites'
import EmptyState from './components/EmptyState'
import LoadingScreen from './components/LoadingScreen'

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)]
}

export default function App() {
  const [fonts, setFonts] = useState([])
  const [loading, setLoading] = useState(false)
  const [synced, setSynced] = useState(false)
  const [activeCategory, setActiveCategory] = useState('all')
  const [view, setView] = useState('combos')
  const [searchQuery, setSearchQuery] = useState('')
  const [sampleText, setSampleText] = useState(getRandomSampleText())
  const [headingFont, setHeadingFont] = useState(null)
  const [bodyFont, setBodyFont] = useState(null)
  const [headingWeight, setHeadingWeight] = useState(400)
  const [bodyWeight, setBodyWeight] = useState(400)
  const [headingLineHeight, setHeadingLineHeight] = useState(1.0)
  const [bodyLineHeight, setBodyLineHeight] = useState(1.7)
  const [headingTracking, setHeadingTracking] = useState(0)
  const [bodyTracking, setBodyTracking] = useState(0)
  const [headingSize, setHeadingSize] = useState(72)
  const [bodySize, setBodySize] = useState(18)
  const [rollingHeading, setRollingHeading] = useState(false)
  const [rollingBody, setRollingBody] = useState(false)

  const syncFonts = useCallback(async () => {
    setLoading(true)
    try {
      const detected = await loadSystemFonts()
      setFonts(detected)
      setSynced(true)

      // Pick initial heading + body
      setHeadingFont(pickRandom(detected))
      setBodyFont(pickRandom(detected))
    } catch (err) {
      console.error('Failed to load fonts:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  const rollHeading = useCallback(() => {
    if (fonts.length < 2) return
    setRollingHeading(true)
    setTimeout(() => {
      setHeadingFont(pickRandom(fonts))
      setHeadingWeight(400)
      setSampleText(getRandomSampleText())
      setRollingHeading(false)
    }, 250)
  }, [fonts])

  const rollBody = useCallback(() => {
    if (fonts.length < 2) return
    setRollingBody(true)
    setTimeout(() => {
      setBodyFont(pickRandom(fonts))
      setBodyWeight(400)
      setRollingBody(false)
    }, 250)
  }, [fonts])

  const rollBoth = useCallback(() => {
    if (fonts.length < 2) return
    setRollingHeading(true)
    setRollingBody(true)
    setTimeout(() => {
      setHeadingFont(pickRandom(fonts))
      setBodyFont(pickRandom(fonts))
      setHeadingWeight(400)
      setBodyWeight(400)
      setSampleText(getRandomSampleText())
      setRollingHeading(false)
      setRollingBody(false)
    }, 250)
  }, [fonts])

  const filteredFonts = fonts.filter(f => {
    const matchesCategory = activeCategory === 'all' || f.category === activeCategory
    const matchesSearch = !searchQuery || f.family.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesCategory && matchesSearch
  })

  const categoryFontCounts = CATEGORIES.reduce((acc, cat) => {
    acc[cat.id] = cat.id === 'all'
      ? fonts.length
      : fonts.filter(f => f.category === cat.id).length
    return acc
  }, {})

  return (
    <div className="app">
      {loading && <LoadingScreen />}

      <Header
        synced={synced}
        fontCount={fonts.length}
        onSync={syncFonts}
        view={view}
        onViewChange={setView}
      />

      <main className="main">
        {!synced ? (
          <EmptyState onSync={syncFonts} loading={loading} />
        ) : view === 'combos' ? (
          <ComboViewer
            headingFont={headingFont}
            bodyFont={bodyFont}
            headingWeight={headingWeight}
            bodyWeight={bodyWeight}
            onHeadingWeightChange={setHeadingWeight}
            onBodyWeightChange={setBodyWeight}
            headingLineHeight={headingLineHeight}
            bodyLineHeight={bodyLineHeight}
            onHeadingLineHeightChange={setHeadingLineHeight}
            onBodyLineHeightChange={setBodyLineHeight}
            headingTracking={headingTracking}
            bodyTracking={bodyTracking}
            onHeadingTrackingChange={setHeadingTracking}
            onBodyTrackingChange={setBodyTracking}
            headingSize={headingSize}
            bodySize={bodySize}
            onHeadingSizeChange={setHeadingSize}
            onBodySizeChange={setBodySize}
            sampleText={sampleText}
            onRollHeading={rollHeading}
            onRollBody={rollBody}
            onRollBoth={rollBoth}
            rollingHeading={rollingHeading}
            rollingBody={rollingBody}
            fonts={fonts}
          />
        ) : view === 'library' ? (
          <FontLibrary
            fonts={filteredFonts}
            categories={CATEGORIES}
            activeCategory={activeCategory}
            onCategoryChange={setActiveCategory}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            categoryFontCounts={categoryFontCounts}
          />
        ) : view === 'preview' ? (
          <TextPreview fonts={fonts} categories={CATEGORIES} />
        ) : (
          <Favorites fonts={fonts} />
        )}
      </main>
    </div>
  )
}
