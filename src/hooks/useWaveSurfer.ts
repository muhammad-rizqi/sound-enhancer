import { useEffect, useRef, useState, useCallback } from 'react'
import WaveSurfer from 'wavesurfer.js'

interface UseWaveSurferOptions {
  waveColor?: string
  progressColor?: string
  height?: number
  barWidth?: number
  barGap?: number
  barRadius?: number
}

interface UseWaveSurferReturn {
  containerRef: (node: HTMLDivElement | null) => void
  isReady: boolean
  isPlaying: boolean
  currentTime: number
  duration: number
  play: () => void
  pause: () => void
  playPause: () => void
  seekTo: (progress: number) => void
  waveSurfer: WaveSurfer | null
}

export function useWaveSurfer(audioUrl: string | undefined, options: UseWaveSurferOptions = {}): UseWaveSurferReturn {
  const wsRef = useRef<WaveSurfer | null>(null)
  const [isReady, setIsReady] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [container, setContainer] = useState<HTMLDivElement | null>(null)
  const containerRefCb = useRef<HTMLDivElement | null>(null)

  const containerRef = useCallback((node: HTMLDivElement | null) => {
    containerRefCb.current = node
    if (node) {
      setContainer(node)
    }
  }, [])

  useEffect(() => {
    if (!container) return

    if (wsRef.current) {
      wsRef.current.destroy()
      wsRef.current = null
    }

    const ws = WaveSurfer.create({
      container,
      waveColor: options.waveColor ?? '#818cf8',
      progressColor: options.progressColor ?? '#6366f1',
      height: options.height ?? 120,
      barWidth: options.barWidth ?? 2,
      barGap: options.barGap ?? 1,
      barRadius: options.barRadius ?? 2,
    })

    wsRef.current = ws
    setIsReady(false)

    ws.on('ready', () => {
      setIsReady(true)
      setDuration(ws.getDuration())
    })
    ws.on('play', () => setIsPlaying(true))
    ws.on('pause', () => setIsPlaying(false))
    ws.on('finish', () => setIsPlaying(false))
    ws.on('timeupdate', (time) => setCurrentTime(time))

    if (audioUrl) {
      ws.load(audioUrl)
    }

    return () => {
      ws.destroy()
      wsRef.current = null
      setIsReady(false)
    }
  }, [container])

  useEffect(() => {
    const ws = wsRef.current
    if (!ws || !audioUrl) return
    ws.load(audioUrl)
  }, [audioUrl])

  const play = useCallback(() => wsRef.current?.play(), [])
  const pause = useCallback(() => wsRef.current?.pause(), [])
  const playPause = useCallback(() => wsRef.current?.playPause(), [])
  const seekTo = useCallback((p: number) => wsRef.current?.seekTo(p), [])

  return {
    containerRef,
    isReady,
    isPlaying,
    currentTime,
    duration,
    play,
    pause,
    playPause,
    seekTo,
    waveSurfer: wsRef.current,
  }
}
