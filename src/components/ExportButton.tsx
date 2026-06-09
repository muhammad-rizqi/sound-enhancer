import { useCallback, useState } from 'react'
import { audioBufferToWav, downloadBlob, getFilenameWithoutExt, audioBufferToMp3 } from '../utils/exportAudio'

interface ExportButtonProps {
  buffer: AudioBuffer | null
  originalName?: string
  disabled?: boolean
}

export function ExportButton({ buffer, originalName, disabled }: ExportButtonProps) {
  const [format, setFormat] = useState<'wav' | 'mp3'>('wav')

  const handleExport = useCallback(() => {
    if (!buffer) return
    const baseName = originalName ? getFilenameWithoutExt(originalName) : 'enhanced'

    if (format === 'wav') {
      const blob = audioBufferToWav(buffer)
      downloadBlob(blob, `${baseName}_enhanced.wav`)
    } else {
      const blob = audioBufferToMp3(buffer)
      downloadBlob(blob, `${baseName}_enhanced.mp3`)
    }
  }, [buffer, format, originalName])

  if (!buffer) return null

  return (
    <div className="rounded-xl border border-gray-200 dark:border-gray-800 p-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <svg className="h-5 w-5 text-green-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Enhanced audio ready</span>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={format}
            onChange={e => setFormat(e.target.value as 'wav' | 'mp3')}
            disabled={disabled}
            className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-2 py-1.5 text-sm text-gray-700 dark:text-gray-300 disabled:opacity-40"
          >
            <option value="wav">WAV</option>
            <option value="mp3">MP3</option>
          </select>

          <button
            onClick={handleExport}
            disabled={disabled}
            className="rounded-lg bg-indigo-500 px-4 py-1.5 text-sm font-medium text-white hover:bg-indigo-600 active:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Download
          </button>
        </div>
      </div>
    </div>
  )
}
