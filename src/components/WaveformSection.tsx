import { useState, useRef, useCallback } from 'react'
import { useWaveSurfer } from '../hooks/useWaveSurfer'

interface WaveformSectionProps {
  originalUrl?: string
  enhancedUrl?: string
}

export function WaveformSection({ originalUrl, enhancedUrl }: WaveformSectionProps) {
  const [compareMode, setCompareMode] = useState(false)
  const [sliderPos, setSliderPos] = useState(50)
  const sliderRef = useRef<HTMLDivElement>(null)
  const syncRef = useRef<boolean>(false)

  const orig = useWaveSurfer(originalUrl, { waveColor: '#818cf8', progressColor: '#6366f1' })
  const enh = useWaveSurfer(enhancedUrl, { waveColor: '#34d399', progressColor: '#10b981' })

  const handleSliderMove = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    const rect = sliderRef.current?.getBoundingClientRect()
    if (!rect) return
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX
    const pct = ((clientX - rect.left) / rect.width) * 100
    setSliderPos(Math.max(0, Math.min(100, pct)))
  }, [])

  const syncPlay = useCallback((source: 'orig' | 'enh') => {
    if (syncRef.current) return
    syncRef.current = true

    const self = source === 'orig' ? orig : enh
    const other = source === 'orig' ? enh : orig

    if (self.isPlaying) {
      other.seekTo(self.currentTime / (self.duration || 1))
      other.play()
    } else {
      other.pause()
    }

    setTimeout(() => { syncRef.current = false }, 50)
  }, [orig, enh])

  const hasAudio = originalUrl || enhancedUrl

  if (!hasAudio) {
    return (
      <div className="rounded-xl border border-gray-200 dark:border-gray-800 p-10 text-center">
        <svg className="mx-auto h-8 w-8 text-gray-300 dark:text-gray-600 mb-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M9 18V5l12-2v13" />
          <circle cx="6" cy="18" r="3" />
          <circle cx="18" cy="16" r="3" />
        </svg>
        <p className="text-sm text-gray-400 dark:text-gray-500">Upload or record audio to see waveform</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Waveform</span>
          {originalUrl && enhancedUrl && (
            <button
              onClick={() => setCompareMode(p => !p)}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                compareMode
                  ? 'bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              {compareMode ? 'Side by Side' : 'Compare'}
            </button>
          )}
        </div>
      </div>

      {compareMode && originalUrl && enhancedUrl ? (
        <div
          ref={sliderRef}
          className="relative overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800 select-none"
          onMouseMove={handleSliderMove}
          onTouchMove={handleSliderMove}
          style={{ height: 150 }}
        >
          <div className="absolute inset-0 bg-gray-50 dark:bg-gray-900/50">
            <div className="flex items-center justify-between px-3 py-1">
              <span className="text-xs font-medium text-gray-500">Original</span>
              <button
                onClick={() => { orig.isPlaying ? orig.pause() : orig.play(); syncPlay('orig') }}
                className="text-xs text-indigo-500 hover:text-indigo-600"
              >
                {orig.isPlaying ? '⏸' : '▶'}
              </button>
            </div>
            <div ref={orig.containerRef} className="px-2" />
          </div>

          <div
            className="absolute inset-0 overflow-hidden bg-indigo-50/30 dark:bg-indigo-950/20"
            style={{ width: `${sliderPos}%` }}
          >
            <div className="flex items-center justify-between px-3 py-1">
              <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">Enhanced</span>
              <button
                onClick={() => { enh.isPlaying ? enh.pause() : enh.play(); syncPlay('enh') }}
                className="text-xs text-emerald-500 hover:text-emerald-600"
              >
                {enh.isPlaying ? '⏸' : '▶'}
              </button>
            </div>
            <div ref={enh.containerRef} className="px-2" />
          </div>

          <div
            className="absolute top-0 bottom-0 w-0.5 bg-indigo-500 cursor-ew-resize z-10"
            style={{ left: `${sliderPos}%` }}
          >
            <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-8 w-8 rounded-full bg-indigo-500 shadow-lg flex items-center justify-center">
              <svg className="h-4 w-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          {originalUrl && (
            <div className="rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
              <div className="flex items-center justify-between px-3 py-1.5 bg-gray-50 dark:bg-gray-900/50">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-indigo-500" />
                  <span className="text-xs font-medium text-gray-600 dark:text-gray-400">Original</span>
                </div>
                <button
                  onClick={() => orig.playPause()}
                  className="rounded-md px-2 py-0.5 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 transition-colors"
                >
                  {orig.isPlaying ? 'Pause' : 'Play'}
                </button>
              </div>
              <div ref={orig.containerRef} className="px-2 py-1" />
            </div>
          )}

          {enhancedUrl && (
            <div className="rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
              <div className="flex items-center justify-between px-3 py-1.5 bg-emerald-50/50 dark:bg-emerald-950/20">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-emerald-500" />
                  <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">Enhanced</span>
                </div>
                <button
                  onClick={() => enh.playPause()}
                  className="rounded-md px-2 py-0.5 text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 transition-colors"
                >
                  {enh.isPlaying ? 'Pause' : 'Play'}
                </button>
              </div>
              <div ref={enh.containerRef} className="px-2 py-1" />
            </div>
          )}
        </div>
      )}
    </div>
  )
}
