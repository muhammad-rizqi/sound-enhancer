import type { ProcessingState } from '../types'

interface ProcessingIndicatorProps {
  state: ProcessingState
  onCancel?: () => void
}

export function ProcessingIndicator({ state, onCancel }: ProcessingIndicatorProps) {
  if (state.stage === 'idle' || state.stage === 'done') return null

  const messages: Record<string, string> = {
    'loading-model': 'Loading AI Model...',
    'ai-enhancing': 'AI Enhancing...',
    'studio-processing': 'Applying Studio Effects...',
    'error': 'Error',
  }

  const iconMap: Record<string, string> = {
    'loading-model': 'M13 10V3L4 14h7v7l9-11h-7z',
    'ai-enhancing': 'M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h6M3 17h6M3 9h6M3 5h6',
    'studio-processing': 'M12 6V12l4 2',
    'error': 'M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z',
  }

  const isError = state.stage === 'error'
  const isDone = state.progress >= 1

  return (
    <div className="rounded-xl border border-gray-200 dark:border-gray-800 p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <svg className={`h-5 w-5 ${isError ? 'text-red-500' : 'text-indigo-500'} ${state.stage === 'ai-enhancing' ? 'animate-spin' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d={iconMap[state.stage] || iconMap['ai-enhancing']} />
          </svg>
          <span className={`text-sm font-medium ${isError ? 'text-red-600 dark:text-red-400' : 'text-gray-700 dark:text-gray-300'}`}>
            {isError ? state.message : messages[state.stage] || 'Processing...'}
          </span>
        </div>
        {onCancel && !isError && !isDone && (
          <button onClick={onCancel} className="text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
            Cancel
          </button>
        )}
      </div>

      {!isError && (
        <div className="h-1.5 rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-300 ease-out"
            style={{ width: `${Math.max(5, state.progress * 100)}%` }}
          />
        </div>
      )}
    </div>
  )
}
