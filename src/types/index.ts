export interface EQSettings {
  bass: number
  mid: number
  treble: number
}

export interface CompressorSettings {
  threshold: number
  ratio: number
  attack: number
  release: number
}

export interface LimiterSettings {
  threshold: number
}

export interface ExciterSettings {
  amount: number
}

export interface StudioSettings {
  eq: EQSettings
  compressor: CompressorSettings
  limiter: LimiterSettings
  exciter: ExciterSettings
}

export interface ProcessingState {
  stage: 'idle' | 'loading-model' | 'ai-enhancing' | 'studio-processing' | 'done' | 'error'
  progress: number
  message: string
}

export type Theme = 'light' | 'dark'
