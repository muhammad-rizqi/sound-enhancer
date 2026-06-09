import lamejs from 'lamejs'

export function audioBufferToWav(buffer: AudioBuffer): Blob {
  const numChannels = buffer.numberOfChannels
  const sampleRate = buffer.sampleRate
  const format = 1
  const bitsPerSample = 16

  const data = buffer.getChannelData(0)
  const dataLength = data.length
  const byteRate = sampleRate * numChannels * bitsPerSample / 8
  const blockAlign = numChannels * bitsPerSample / 8
  const headerSize = 44
  const dataSize = dataLength * numChannels * bitsPerSample / 8
  const totalSize = headerSize + dataSize

  const arrayBuffer = new ArrayBuffer(totalSize)
  const view = new DataView(arrayBuffer)

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i))
  }

  writeString(0, 'RIFF')
  view.setUint32(4, totalSize - 8, true)
  writeString(8, 'WAVE')
  writeString(12, 'fmt ')
  view.setUint32(16, 16, true)
  view.setUint16(20, format, true)
  view.setUint16(22, numChannels, true)
  view.setUint32(24, sampleRate, true)
  view.setUint32(28, byteRate, true)
  view.setUint16(32, blockAlign, true)
  view.setUint16(34, bitsPerSample, true)
  writeString(36, 'data')
  view.setUint32(40, dataSize, true)

  let offset = 44
  for (let i = 0; i < dataLength; i++) {
    const sample = Math.max(-1, Math.min(1, data[i]))
    const intSample = sample < 0 ? sample * 0x8000 : sample * 0x7FFF
    view.setInt16(offset, intSample, true)
    offset += 2
  }

  return new Blob([arrayBuffer], { type: 'audio/wav' })
}

export function audioBufferToMp3(buffer: AudioBuffer): Blob {
  const data = buffer.getChannelData(0)
  const sampleRate = Math.min(buffer.sampleRate, 48000)
  const channels = buffer.numberOfChannels

  const samples = new Int16Array(data.length)
  for (let i = 0; i < data.length; i++) {
    const s = Math.max(-1, Math.min(1, data[i]))
    samples[i] = s < 0 ? s * 0x8000 : s * 0x7FFF
  }

  const { Mp3Encoder } = lamejs
  const encoder = new Mp3Encoder(channels, sampleRate, 128)
  const mp3Data: Int8Array[] = []
  const blockSize = 1152

  for (let i = 0; i < samples.length; i += blockSize) {
    const chunk = samples.subarray(i, i + blockSize)
    const encoded = encoder.encodeBuffer(chunk)
    if (encoded.length > 0) mp3Data.push(encoded)
  }

  const flush = encoder.flush()
  if (flush.length > 0) mp3Data.push(flush)

  const totalLen = mp3Data.reduce((acc, arr) => acc + arr.length, 0)
  const combined = new Int8Array(totalLen)
  let offset = 0
  for (const arr of mp3Data) {
    combined.set(arr, offset)
    offset += arr.length
  }

  return new Blob([combined], { type: 'audio/mp3' })
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export function getFilenameWithoutExt(path: string): string {
  const base = path.split('/').pop() || 'audio'
  return base.replace(/\.[^/.]+$/, '')
}
