import { useState, useCallback, useEffect, useRef } from 'react'
import { Layout } from './components/Layout'
import { AudioInput } from './components/AudioInput'
import { WaveformSection } from './components/WaveformSection'
import { ControlPanel } from './components/ControlPanel'
import { ExportButton } from './components/ExportButton'
import { ProcessingIndicator } from './components/ProcessingIndicator'
import { useTheme } from './hooks/useTheme'
import { useEnhancer } from './hooks/useEnhancer'
import { audioBufferToWav } from './utils/exportAudio'
import type { StudioSettings } from './types'

const DEFAULT_STUDIO: StudioSettings = {
  eq: { bass: 0, mid: 0, treble: 0 },
  compressor: { threshold: -24, ratio: 3, attack: 0.003, release: 0.25 },
  limiter: { threshold: -6 },
  exciter: { amount: 0 },
}

export default function App() {
  const { theme, toggle } = useTheme()
  const [originalBuffer, setOriginalBuffer] = useState<AudioBuffer | null>(null)
  const [originalUrl, setOriginalUrl] = useState<string | null>(null)
  const [enhancedUrl, setEnhancedUrl] = useState<string | null>(null)
  const [originalName, setOriginalName] = useState<string>('')
  const [studioSettings, setStudioSettings] = useState<StudioSettings>(DEFAULT_STUDIO)
  const [aiStrength, setAiStrength] = useState(50)
  const enhancer = useEnhancer()
  const enhancedUrlRef = useRef<string | null>(null)

  useEffect(() => {
    if (enhancedUrlRef.current) {
      URL.revokeObjectURL(enhancedUrlRef.current)
    }
    if (enhancer.enhancedBuffer) {
      const blob = audioBufferToWav(enhancer.enhancedBuffer)
      const url = URL.createObjectURL(blob)
      enhancedUrlRef.current = url
      setEnhancedUrl(url)
    } else {
      setEnhancedUrl(null)
    }
    return () => {
      if (enhancedUrlRef.current) {
        URL.revokeObjectURL(enhancedUrlRef.current)
      }
    }
  }, [enhancer.enhancedBuffer])

  const handleAudio = useCallback(async (blob: Blob, name: string) => {
    if (originalUrl) URL.revokeObjectURL(originalUrl)
    setOriginalName(name)
    setEnhancedUrl(null)
    enhancer.reset()

    const ctx = new AudioContext({ sampleRate: 48000 })
    const arrayBuffer = await blob.arrayBuffer()
    const audioBuffer = await ctx.decodeAudioData(arrayBuffer)
    setOriginalBuffer(audioBuffer)

    const url = URL.createObjectURL(blob)
    setOriginalUrl(url)
  }, [enhancer])

  const handleEnhance = useCallback(async () => {
    if (!originalBuffer) return
    setEnhancedUrl(null)
    await enhancer.enhance(originalBuffer, studioSettings, aiStrength)
  }, [originalBuffer, studioSettings, enhancer])

  const handleCancel = useCallback(() => {
    enhancer.cancel()
  }, [enhancer])

  const isProcessing = enhancer.state.stage === 'loading-model' ||
    enhancer.state.stage === 'ai-enhancing' ||
    enhancer.state.stage === 'studio-processing'

  return (
    <Layout theme={theme} onToggleTheme={toggle}>
      <div className="space-y-6">
        <AudioInput onAudio={handleAudio} disabled={isProcessing} />

        <ProcessingIndicator state={enhancer.state} onCancel={handleCancel} />

        <WaveformSection
          originalUrl={originalUrl ?? undefined}
          enhancedUrl={enhancedUrl ?? undefined}
        />

        {originalBuffer && (
          <div className="grid gap-6 md:grid-cols-[1fr_320px]">
            <ControlPanel
              disabled={!originalBuffer}
              processing={isProcessing}
              settings={studioSettings}
              onChange={setStudioSettings}
              onEnhance={handleEnhance}
              aiStrength={aiStrength}
              onAiStrengthChange={setAiStrength}
            />
            <div className="space-y-4">
              {enhancer.enhancedBuffer && (
                <ExportButton
                  buffer={enhancer.enhancedBuffer}
                  originalName={originalName}
                />
              )}
            </div>
          </div>
        )}
      </div>
    </Layout>
  )
}
