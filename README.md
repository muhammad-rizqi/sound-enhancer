# Voice Enhancer

Transform low-quality microphone audio into studio-grade voice-over quality — entirely in your browser, no backend required.

> **[Try the live demo →](https://voice-enhancer.netlify.app/)**

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:5173`, upload or record audio, tweak the effects, and hit **Enhance Audio**.

## Features

- **Upload** audio files (drag & drop) or **Record** from your microphone
- **AI Enhancement** — noise suppression + speech enhancement via [FastEnhancer](https://github.com/ryyr-ry/fastenhancer-web) (ICASSP 2026)
- **Studio Effects** — EQ (Bass/Mid/Treble), Compressor, Limiter, Exciter
- **Before/After** — dual waveform display with interactive comparison slider
- **Dark/Light theme** toggle
- **Export** as WAV or MP3

## How It Works

1. **FastEnhancer** (ICASSP 2026) — an RNNFormer model trained for real-time speech enhancement, compiled to WASM SIMD via C and running entirely in the browser.
2. Audio is processed frame-by-frame (512 samples @ 48 kHz), with each frame passed through the neural network to suppress noise and enhance speech clarity.
3. The AI output is blended with the original signal (dry/wet mix) according to the strength slider.
4. The result is routed through a studio DSP chain (EQ → Compressor → Limiter → Exciter) built with the Web Audio API.
5. All processing stays on-device — no audio data ever leaves your machine.

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 19 + TypeScript 6 + Vite 8 |
| Styling | Tailwind CSS v4 |
| Waveform | [WaveSurfer.js](https://wavesurfer.xyz) v7 |
| AI Engine | [fastenhancer-web](https://github.com/ryyr-ry/fastenhancer-web) — FastEnhancer via WASM SIMD |
| Studio DSP | Web Audio API (BiquadFilter, DynamicsCompressor, WaveShaper) |
| MP3 Export | [lamejs](https://github.com/zhuker/lamejs) |

## Project Structure

```
src/
├── components/
│   ├── Layout.tsx              — Header + theme toggle
│   ├── AudioInput.tsx          — Upload drag-drop + record mic
│   ├── WaveformSection.tsx     — Dual WaveSurfer + compare slider
│   ├── ControlPanel.tsx        — AI strength + studio controls
│   ├── ProcessingIndicator.tsx — Progress bar + cancel
│   └── ExportButton.tsx        — Download WAV/MP3
├── hooks/
│   ├── useTheme.ts
│   ├── useRecorder.ts          — MediaRecorder API
│   ├── useWaveSurfer.ts        — WaveSurfer.js wrapper
│   └── useEnhancer.ts          — AI processing + studio chain
├── utils/
│   ├── studioChain.ts          — Web Audio API effect chain
│   └── exportAudio.ts          — WAV + MP3 encoder
├── types/
├── App.tsx
└── main.tsx
```

## License

MIT
