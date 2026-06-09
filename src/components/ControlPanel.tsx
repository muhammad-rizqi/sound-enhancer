import type { StudioSettings } from '../types'

interface ControlPanelProps {
  disabled: boolean
  processing: boolean
  settings: StudioSettings
  onChange: (settings: StudioSettings) => void
  onEnhance: () => void
  aiStrength: number
  onAiStrengthChange: (v: number) => void
}

function Slider({
  label, value, min, max, step, unit, onChange, disabled
}: {
  label: string
  value: number
  min: number
  max: number
  step?: number
  unit?: string
  onChange: (v: number) => void
  disabled?: boolean
}) {
  const pct = ((value - min) / (max - min)) * 100
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <span className="text-xs text-gray-500 dark:text-gray-400">{label}</span>
        <span className="text-xs font-mono text-gray-600 dark:text-gray-300">
          {value}{unit || ''}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step ?? 1}
        value={value}
        onChange={e => onChange(parseFloat(e.target.value))}
        disabled={disabled}
        className="w-full h-1.5 rounded-full appearance-none cursor-pointer
          bg-gray-200 dark:bg-gray-700
          accent-indigo-500
          disabled:opacity-40 disabled:cursor-not-allowed
          [&::-webkit-slider-thumb]:appearance-none
          [&::-webkit-slider-thumb]:h-3.5
          [&::-webkit-slider-thumb]:w-3.5
          [&::-webkit-slider-thumb]:rounded-full
          [&::-webkit-slider-thumb]:bg-indigo-500
          [&::-webkit-slider-thumb]:shadow-sm
          [&::-webkit-slider-thumb]:transition-transform
          [&::-webkit-slider-thumb]:hover:scale-125"
        style={{
          background: `linear-gradient(to right, #6366f1 0%, #6366f1 ${pct}%, #e5e7eb ${pct}%, #e5e7eb 100%)`,
        }}
      />
    </div>
  )
}

function CollapsibleSection({ title, defaultOpen, children }: { title: string; defaultOpen?: boolean; children: React.ReactNode }) {
  return (
    <details defaultChecked={defaultOpen} className="group" open={defaultOpen}>
      <summary className="flex cursor-pointer items-center gap-2 py-1.5 text-sm font-medium text-gray-700 dark:text-gray-300 list-none">
        <svg className="h-3 w-3 transition-transform group-open:rotate-90 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polyline points="9 18 15 12 9 6" />
        </svg>
        {title}
      </summary>
      <div className="mt-2 space-y-3 pl-4 border-l-2 border-gray-100 dark:border-gray-800">
        {children}
      </div>
    </details>
  )
}

export function ControlPanel({
  disabled, processing, settings, onChange, onEnhance, aiStrength, onAiStrengthChange
}: ControlPanelProps) {
  return (
    <div className="rounded-xl border border-gray-200 dark:border-gray-800 divide-y divide-gray-100 dark:divide-gray-800">
      <div className="p-4 space-y-3">
        <Slider
          label="AI Enhancement"
          value={aiStrength}
          min={0}
          max={100}
          unit="%"
          onChange={onAiStrengthChange}
          disabled={disabled}
        />

        <button
          onClick={onEnhance}
          disabled={disabled || processing}
          className="w-full rounded-lg bg-indigo-500 px-4 py-2.5 text-sm font-medium text-white
            hover:bg-indigo-600 active:bg-indigo-700
            disabled:opacity-40 disabled:cursor-not-allowed
            transition-colors"
        >
          {processing ? 'Processing...' : 'Enhance Audio'}
        </button>
      </div>

      <div className="p-4 space-y-2">
        <CollapsibleSection title="EQ">
          <Slider label="Bass" value={settings.eq.bass} min={-12} max={12} unit="dB" onChange={v => onChange({ ...settings, eq: { ...settings.eq, bass: v } })} disabled={disabled} />
          <Slider label="Mid" value={settings.eq.mid} min={-12} max={12} unit="dB" onChange={v => onChange({ ...settings, eq: { ...settings.eq, mid: v } })} disabled={disabled} />
          <Slider label="Treble" value={settings.eq.treble} min={-12} max={12} unit="dB" onChange={v => onChange({ ...settings, eq: { ...settings.eq, treble: v } })} disabled={disabled} />
        </CollapsibleSection>

        <CollapsibleSection title="Compressor">
          <Slider label="Threshold" value={settings.compressor.threshold} min={-60} max={0} unit="dB" onChange={v => onChange({ ...settings, compressor: { ...settings.compressor, threshold: v } })} disabled={disabled} />
          <Slider label="Ratio" value={settings.compressor.ratio} min={1} max={20} step={0.5} onChange={v => onChange({ ...settings, compressor: { ...settings.compressor, ratio: v } })} disabled={disabled} />
          <Slider label="Attack" value={settings.compressor.attack} min={0} max={1} step={0.001} unit="s" onChange={v => onChange({ ...settings, compressor: { ...settings.compressor, attack: v } })} disabled={disabled} />
          <Slider label="Release" value={settings.compressor.release} min={0} max={1} step={0.001} unit="s" onChange={v => onChange({ ...settings, compressor: { ...settings.compressor, release: v } })} disabled={disabled} />
        </CollapsibleSection>

        <CollapsibleSection title="Limiter">
          <Slider label="Threshold" value={settings.limiter.threshold} min={-24} max={0} unit="dB" onChange={v => onChange({ ...settings, limiter: { ...settings.limiter, threshold: v } })} disabled={disabled} />
        </CollapsibleSection>

        <CollapsibleSection title="Exciter">
          <Slider label="Amount" value={settings.exciter.amount} min={0} max={1} step={0.01} onChange={v => onChange({ ...settings, exciter: { ...settings.exciter, amount: v } })} disabled={disabled} />
        </CollapsibleSection>
      </div>
    </div>
  )
}
