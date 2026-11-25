/**
 * generate-audio-cues.mjs — Synthesizes the 3 mono 16-bit 44.1 kHz PCM WAV cues
 * into Assets/Audio/ using only Node.js built-in fs/Buffer (zero npm dependencies).
 *
 * Frequencies locked to Assets/Scripts/Core/PeliPrismConfig.ts:
 * - caution_wood_tap_440hz.wav        : damped 440 Hz wood-tap
 * - urgent_double_pulse_880_1046hz.wav: rapid 880 -> 1046 Hz double-tap
 * - tracking_paused_330_220hz.wav     : calm descending 330 -> 220 Hz two-tone
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SAMPLE_RATE = 44100;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const AUDIO_DIR = path.resolve(__dirname, "../Assets/Audio");

function writeMonoWav(filePath, samples) {
  const numSamples = samples.length;
  const byteRate = SAMPLE_RATE * 2;
  const dataSize = numSamples * 2;
  const buffer = Buffer.alloc(44 + dataSize);

  buffer.write("RIFF", 0, "ascii");
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write("WAVE", 8, "ascii");
  buffer.write("fmt ", 12, "ascii");
  buffer.writeUInt32LE(16, 16); // PCM chunk size
  buffer.writeUInt16LE(1, 20); // PCM format
  buffer.writeUInt16LE(1, 22); // Mono
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(byteRate, 28);
  buffer.writeUInt16LE(2, 32); // Block align
  buffer.writeUInt16LE(16, 34); // Bits per sample
  buffer.write("data", 36, "ascii");
  buffer.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < numSamples; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    buffer.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
  }

  fs.writeFileSync(filePath, buffer);
}

function synthWoodTap440Hz() {
  const durationSec = 0.14;
  const count = Math.floor(SAMPLE_RATE * durationSec);
  const out = new Float32Array(count);
  const attackSec = 0.004;

  for (let i = 0; i < count; i++) {
    const t = i / SAMPLE_RATE;
    const attack = t < attackSec ? t / attackSec : 1.0;
    const decay = Math.exp(-t * 28);
    // Warm 440 Hz marimba/wood fundamental + brief 2nd harmonic click transient
    const body = Math.sin(2 * Math.PI * 440 * t);
    const overtone = 0.25 * Math.exp(-t * 65) * Math.sin(2 * Math.PI * 880 * t);
    out[i] = 0.5 * attack * decay * (body + overtone);
  }
  return out;
}

function synthToneSegment(freqHz, durationSec, amplitude, fadeSec = 0.006) {
  const count = Math.floor(SAMPLE_RATE * durationSec);
  const out = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const t = i / SAMPLE_RATE;
    let env = 1.0;
    if (t < fadeSec) {
      env = 0.5 * (1 - Math.cos((Math.PI * t) / fadeSec));
    } else if (durationSec - t < fadeSec) {
      env = 0.5 * (1 - Math.cos((Math.PI * (durationSec - t)) / fadeSec));
    }
    out[i] = amplitude * env * Math.sin(2 * Math.PI * freqHz * t);
  }
  return out;
}

function concatSegments(segments) {
  const total = segments.reduce((acc, s) => acc + s.length, 0);
  const out = new Float32Array(total);
  let offset = 0;
  for (const seg of segments) {
    out.set(seg, offset);
    offset += seg.length;
  }
  return out;
}

function synthUrgentDoublePulse() {
  return concatSegments([
    synthToneSegment(880, 0.09, 0.62, 0.005),
    new Float32Array(Math.floor(SAMPLE_RATE * 0.045)),
    synthToneSegment(1046, 0.11, 0.65, 0.005),
  ]);
}

function synthTrackingPausedChime() {
  return concatSegments([
    synthToneSegment(330, 0.16, 0.4, 0.012),
    new Float32Array(Math.floor(SAMPLE_RATE * 0.04)),
    synthToneSegment(220, 0.24, 0.38, 0.015),
  ]);
}

fs.mkdirSync(AUDIO_DIR, { recursive: true });
writeMonoWav(
  path.join(AUDIO_DIR, "caution_wood_tap_440hz.wav"),
  synthWoodTap440Hz(),
);
writeMonoWav(
  path.join(AUDIO_DIR, "urgent_double_pulse_880_1046hz.wav"),
  synthUrgentDoublePulse(),
);
writeMonoWav(
  path.join(AUDIO_DIR, "tracking_paused_330_220hz.wav"),
  synthTrackingPausedChime(),
);

console.log("Generated 3 mono PCM WAV audio cues in", AUDIO_DIR);
