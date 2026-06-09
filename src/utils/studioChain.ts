import type { StudioSettings } from '../types'

export function createStudioChain(
  ctx: BaseAudioContext,
  source: AudioNode,
  settings: StudioSettings,
): AudioNode {
  const eqBass = ctx.createBiquadFilter()
  eqBass.type = 'lowshelf'
  eqBass.frequency.value = 300
  eqBass.gain.value = settings.eq.bass
  source.connect(eqBass)

  const eqMid = ctx.createBiquadFilter()
  eqMid.type = 'peaking'
  eqMid.frequency.value = 2000
  eqMid.Q.value = 1
  eqMid.gain.value = settings.eq.mid
  eqBass.connect(eqMid)

  const eqTreble = ctx.createBiquadFilter()
  eqTreble.type = 'highshelf'
  eqTreble.frequency.value = 8000
  eqTreble.gain.value = settings.eq.treble
  eqMid.connect(eqTreble)

  const compressor = ctx.createDynamicsCompressor()
  compressor.threshold.value = settings.compressor.threshold
  compressor.ratio.value = settings.compressor.ratio
  compressor.attack.value = settings.compressor.attack
  compressor.release.value = settings.compressor.release
  eqTreble.connect(compressor)

  const gainNode = ctx.createGain()
  gainNode.gain.value = 1
  compressor.connect(gainNode)

  const limiter = ctx.createDynamicsCompressor()
  limiter.threshold.value = settings.limiter.threshold
  limiter.ratio.value = 20
  limiter.attack.value = 0.001
  limiter.release.value = 0.05
  gainNode.connect(limiter)

  if (settings.exciter.amount > 0) {
    const exciter = ctx.createWaveShaper()
    const k = settings.exciter.amount * 10
    const n = 22050
    const curve = new Float32Array(n)
    for (let i = 0; i < n; i++) {
      const x = (i * 2) / n - 1
      curve[i] = ((1 + k) * x) / (1 + k * Math.abs(x))
    }
    exciter.curve = curve
    exciter.oversample = 'none'

    const bypassGain = ctx.createGain()
    bypassGain.gain.value = settings.exciter.amount

    const dryGain = ctx.createGain()
    dryGain.gain.value = 1 - settings.exciter.amount

    limiter.connect(dryGain)
    limiter.connect(exciter)
    exciter.connect(bypassGain)

    const merger = ctx.createGain()
    dryGain.connect(merger)
    bypassGain.connect(merger)

    return merger
  }

  return limiter
}
