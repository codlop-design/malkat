import { Mp3Encoder } from "@breezystack/lamejs";

const MP3_FRAME_SIZE = 1152;
const MP3_BITRATE_KBPS = 128;

function floatToInt16(samples: Float32Array): Int16Array {
  const result = new Int16Array(samples.length);
  for (let i = 0; i < samples.length; i += 1) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    result[i] = clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff;
  }
  return result;
}

/**
 * Decodes a browser-recorded audio Blob and encodes it as an MP3 Blob (`audio/mpeg`).
 */
export async function encodeAudioToMp3(blob: Blob): Promise<Blob> {
  const AudioCtx =
    window.AudioContext ||
    (window as Window & { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;

  if (!AudioCtx) {
    throw new Error("AudioContext is not supported in this browser.");
  }

  const audioContext = new AudioCtx();
  try {
    const arrayBuffer = await blob.arrayBuffer();
    const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
    const channels = audioBuffer.numberOfChannels >= 2 ? 2 : 1;
    const left = floatToInt16(audioBuffer.getChannelData(0));
    const right =
      channels === 2 ? floatToInt16(audioBuffer.getChannelData(1)) : undefined;

    const encoder = new Mp3Encoder(
      channels,
      audioBuffer.sampleRate,
      MP3_BITRATE_KBPS,
    );
    const mp3Parts: BlobPart[] = [];

    for (let i = 0; i < left.length; i += MP3_FRAME_SIZE) {
      const leftChunk = left.subarray(i, i + MP3_FRAME_SIZE);
      const encoded = right
        ? encoder.encodeBuffer(
            leftChunk,
            right.subarray(i, i + MP3_FRAME_SIZE),
          )
        : encoder.encodeBuffer(leftChunk);

      if (encoded.length > 0) {
        mp3Parts.push(new Uint8Array(encoded));
      }
    }

    const flushed = encoder.flush();
    if (flushed.length > 0) {
      mp3Parts.push(new Uint8Array(flushed));
    }

    const mp3Blob = new Blob(mp3Parts, { type: "audio/mpeg" });
    if (mp3Blob.size === 0) {
      throw new Error("Encoded MP3 output is empty.");
    }

    return mp3Blob;
  } finally {
    await audioContext.close().catch(() => undefined);
  }
}
