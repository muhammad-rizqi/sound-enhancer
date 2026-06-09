import { useState, useCallback, useRef } from 'react'
import { loadModel } from 'fastenhancer-web'
import type { Denoiser, LoadedModel } from 'fastenhancer-web'
import type { ProcessingState, StudioSettings } from '../types'
import { createStudioChain } from '../utils/studioChain'

const DEFAULT_STUDIO: StudioSettings = {
  eq: { bass: 0, mid: 0, treble: 0 },
  compressor: { threshold: -30, ratio: 2, attack: 0.005, release: 0.1 },
  limiter: { threshold: -3 },
  exciter: { amount: 0 },
}

interface UseEnhancerReturn {
  state: ProcessingState
  enhancedBuffer: AudioBuffer | null
  enhance: (buffer: AudioBuffer, studio?: StudioSettings, aiStrength?: number) => Promise<void>
  cancel: () => void
  reset: () => void
}

export function useEnhancer(): UseEnhancerReturn {
  const [state, setState] = useState<ProcessingState>({ stage: 'idle', progress: 0, message: '' })
  const [enhancedBuffer, setEnhancedBuffer] = useState<AudioBuffer | null>(null)
  const cancelledRef = useRef(false)

  const cancel = useCallback(() => {
    cancelledRef.current = true
    setState({ stage: 'idle', progress: 0, message: '' })
  }, [])

  const reset = useCallback(() => {
    setEnhancedBuffer(null)
    setState({ stage: 'idle', progress: 0, message: '' })
    cancelledRef.current = false
  }, [])

  const enhance = useCallback(async (buffer: AudioBuffer, studio: StudioSettings = DEFAULT_STUDIO, aiStrength: number = 50) => {
    cancelledRef.current = false
    const strength = Math.max(0, Math.min(100, aiStrength)) / 100
    setState({ stage: 'loading-model', progress: 0, message: 'Loading AI model...' })

    try {
      setState({ stage: 'loading-model', progress: 0.1, message: 'Loading FastEnhancer model...' })
      const model: LoadedModel = await loadModel('base')
      if (cancelledRef.current) return

      setState({ stage: 'ai-enhancing', progress: 0.2, message: 'AI processing audio...' })
      const denoiser: Denoiser = await model.createDenoiser()
      if (cancelledRef.current) { denoiser.destroy(); return }

      denoiser.agcEnabled = false
      denoiser.hpfEnabled = false

      const inputData = buffer.getChannelData(0)
      const hopSize = model.hopSize
      const totalSamples = inputData.length
      const outputData = new Float32Array(totalSamples)
      const frame = new Float32Array(hopSize)
      const totalFrames = Math.ceil(totalSamples / hopSize)

      for (let i = 0; i < totalFrames; i++) {
        if (cancelledRef.current) { denoiser.destroy(); return }

        const offset = i * hopSize
        const remaining = totalSamples - offset
        const chunkSize = Math.min(hopSize, remaining)

        frame.set(inputData.subarray(offset, offset + chunkSize))
        if (chunkSize < hopSize) frame.fill(0, chunkSize)

        const processed = denoiser.processFrame(frame)
        const dry = inputData.subarray(offset, offset + chunkSize)
        const wet = processed.subarray(0, chunkSize)

        for (let j = 0; j < chunkSize; j++) {
          outputData[offset + j] = wet[j] * strength + dry[j] * (1 - strength)
        }

        if (i % 50 === 0) {
          const p = 0.2 + (i / totalFrames) * 0.4
          setState(s => ({ ...s, progress: p }))
          await new Promise(r => setTimeout(r, 0))
        }
      }

      denoiser.destroy()

      const smoothed = new Float32Array(totalSamples)
      const smooth = 0.35
      let prev = outputData[0]
      for (let i = 0; i < totalSamples; i++) {
        prev += smooth * (outputData[i] - prev)
        smoothed[i] = Math.max(-1, Math.min(1, prev))
      }

      setState({ stage: 'studio-processing', progress: 0.65, message: 'Applying studio effects...' })
      const offCtx = new OfflineAudioContext(1, totalSamples, buffer.sampleRate)
      const source = offCtx.createBufferSource()
      const audioBuf = offCtx.createBuffer(1, totalSamples, buffer.sampleRate)
      audioBuf.copyToChannel(smoothed, 0)
      source.buffer = audioBuf

      const outputNode = createStudioChain(offCtx, source, studio)
      outputNode.connect(offCtx.destination)
      source.start()

      if (cancelledRef.current) return
      setState({ stage: 'studio-processing', progress: 0.8, message: 'Rendering final audio...' })
      const rendered = await offCtx.startRendering()

      if (cancelledRef.current) return
      setEnhancedBuffer(rendered)
      setState({ stage: 'done', progress: 1, message: 'Enhancement complete!' })
    } catch (err) {
      if (cancelledRef.current) return
      setState({
        stage: 'error',
        progress: 0,
        message: err instanceof Error ? err.message : 'Enhancement failed',
      })
    }
  }, [])

  return { state, enhancedBuffer, enhance, cancel, reset }
}
