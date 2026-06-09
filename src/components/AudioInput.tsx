import { useState, useRef, useCallback } from 'react'
import { useRecorder } from '../hooks/useRecorder'

interface AudioInputProps {
  onAudio: (blob: Blob, name: string) => void
  disabled: boolean
}

export function AudioInput({ onAudio, disabled }: AudioInputProps) {
  const [mode, setMode] = useState<'upload' | 'record'>('upload')
  const [dragOver, setDragOver] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const recorder = useRecorder()
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null)

  const handleFiles = useCallback((files: FileList | null) => {
    if (!files || files.length === 0) return
    const file = files[0]
    onAudio(file, file.name)
  }, [onAudio])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    handleFiles(e.dataTransfer.files)
  }, [handleFiles])

  const handleRecord = useCallback(async () => {
    if (recorder.isRecording) {
      const blob = await recorder.stop()
      if (blob) {
        setRecordedBlob(blob)
        onAudio(blob, 'recording.webm')
      }
    } else {
      await recorder.start()
    }
  }, [recorder, onAudio])

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60)
    const sec = Math.floor(s % 60)
    return `${m}:${sec.toString().padStart(2, '0')}`
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-1 rounded-lg bg-gray-100 dark:bg-gray-800 p-1 w-fit">
        <button
          onClick={() => setMode('upload')}
          className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
            mode === 'upload'
              ? 'bg-white dark:bg-gray-700 text-indigo-600 dark:text-indigo-400 shadow-sm'
              : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
          }`}
        >
          Upload
        </button>
        <button
          onClick={() => setMode('record')}
          className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
            mode === 'record'
              ? 'bg-white dark:bg-gray-700 text-red-600 dark:text-red-400 shadow-sm'
              : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
          }`}
        >
          Record
        </button>
      </div>

      {mode === 'upload' ? (
        <div
          onDrop={handleDrop}
          onDragOver={e => { e.preventDefault(); setDragOver(true) }}
          onDragLeave={() => setDragOver(false)}
          onClick={() => fileInputRef.current?.click()}
          className={`cursor-pointer rounded-xl border-2 border-dashed p-10 text-center transition-all ${
            dragOver
              ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/30'
              : 'border-gray-300 dark:border-gray-700 hover:border-gray-400 dark:hover:border-gray-600'
          } ${disabled ? 'opacity-50 pointer-events-none' : ''}`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*"
            className="hidden"
            onChange={e => handleFiles(e.target.files)}
          />
          <svg className="mx-auto h-10 w-10 text-gray-400 dark:text-gray-500 mb-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
          </svg>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            <span className="font-medium text-indigo-600 dark:text-indigo-400">Click</span> to browse or drop audio files here
          </p>
          <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">Supports WAV, MP3, M4A, OGG, WebM</p>
        </div>
      ) : (
        <div className={`rounded-xl border-2 p-10 text-center transition-all ${
          recorder.isRecording
            ? 'border-red-400 bg-red-50 dark:bg-red-950/20'
            : 'border-gray-300 dark:border-gray-700'
        } ${disabled ? 'opacity-50 pointer-events-none' : ''}`}>
          {recorder.error && (
            <p className="text-sm text-red-500 mb-3">{recorder.error}</p>
          )}

          <button
            onClick={handleRecord}
            className={`relative mx-auto flex h-16 w-16 items-center justify-center rounded-full transition-all ${
              recorder.isRecording
                ? 'bg-red-500 hover:bg-red-600 animate-pulse'
                : 'bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600'
            }`}
            disabled={disabled}
          >
            {recorder.isRecording ? (
              <div className="h-5 w-5 rounded-sm bg-white" />
            ) : (
              <div className="h-5 w-5 rounded-full bg-red-500" />
            )}
          </button>

          <p className="mt-3 text-sm font-medium text-gray-700 dark:text-gray-300">
            {recorder.isRecording ? 'Recording...' : 'Click to start recording'}
          </p>

          {recorder.isRecording && (
            <p className="mt-1 text-lg font-mono text-red-500">{formatTime(recorder.duration)}</p>
          )}
        </div>
      )}
    </div>
  )
}
