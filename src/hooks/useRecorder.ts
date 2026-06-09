import { useState, useRef, useCallback } from 'react'

interface UseRecorderReturn {
  stream: MediaStream | null
  isRecording: boolean
  duration: number
  start: () => Promise<void>
  stop: () => Promise<Blob | null>
  error: string | null
}

export function useRecorder(): UseRecorderReturn {
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [isRecording, setIsRecording] = useState(false)
  const [duration, setDuration] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const mediaRecorder = useRef<MediaRecorder | null>(null)
  const chunks = useRef<Blob[]>([])
  const timerRef = useRef<number>(0)
  const startTimeRef = useRef<number>(0)

  const start = useCallback(async () => {
    try {
      setError(null)
      const s = await navigator.mediaDevices.getUserMedia({
        audio: {
          sampleRate: 48000,
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: false,
        },
      })
      setStream(s)

      const recorder = new MediaRecorder(s, { mimeType: 'audio/webm;codecs=opus' })
      mediaRecorder.current = recorder
      chunks.current = []

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.current.push(e.data)
      }

      recorder.start(100)
      setIsRecording(true)
      startTimeRef.current = Date.now()
      setDuration(0)
      timerRef.current = window.setInterval(() => {
        setDuration((Date.now() - startTimeRef.current) / 1000)
      }, 100)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to access microphone')
    }
  }, [])

  const stop = useCallback(async (): Promise<Blob | null> => {
    return new Promise((resolve) => {
      const recorder = mediaRecorder.current
      if (!recorder || recorder.state === 'inactive') {
        resolve(null)
        return
      }

      clearInterval(timerRef.current)

      recorder.onstop = () => {
        const blob = new Blob(chunks.current, { type: 'audio/webm' })
        setIsRecording(false)
        setDuration(0)
        if (stream) {
          stream.getTracks().forEach(t => t.stop())
          setStream(null)
        }
        resolve(blob)
      }

      recorder.stop()
    })
  }, [stream])

  return { stream, isRecording, duration, start, stop, error }
}
