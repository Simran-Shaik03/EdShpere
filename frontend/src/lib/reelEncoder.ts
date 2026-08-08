import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile, toBlobURL } from '@ffmpeg/util';
import { toPng } from 'html-to-image';

export interface ReelExportProgress {
  ratio: number; // 0 to 1
  stage: string;
}

/**
 * Encodes a reel video from a container element by sampling DOM frames over durationSec
 * using html-to-image and ffmpeg.wasm.
 */
export async function encodeReelVideo(
  containerEl: HTMLElement,
  options: {
    durationSec?: number; // default 15
    fps?: number; // default 10 fps for fast client-side encoding
    width?: number; // 1080
    height?: number; // 1920
    onProgress?: (p: ReelExportProgress) => void;
  }
): Promise<Blob> {
  const {
    durationSec = 15,
    fps = 10,
    width = 1080,
    height = 1920,
    onProgress,
  } = options;

  onProgress?.({ ratio: 0.05, stage: 'Initializing FFmpeg encoder engine...' });

  const ffmpeg = new FFmpeg();

  // Load ffmpeg.wasm core binaries from CDN or unpkg
  const baseURL = 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/umd';
  await ffmpeg.load({
    coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, 'text/javascript'),
    wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm'),
  });

  onProgress?.({ ratio: 0.15, stage: 'Capturing animation frame sequence...' });

  const totalFrames = durationSec * fps;
  const frameIntervalMs = 1000 / fps;

  // Capture frames from the element
  for (let i = 0; i < totalFrames; i++) {
    const frameIndex = String(i).padStart(4, '0');
    const dataUrl = await toPng(containerEl, {
      width,
      height,
      pixelRatio: 1,
      style: {
        transform: 'scale(1)',
        transformOrigin: 'top left',
        borderRadius: '0px',
      },
    });

    const fileData = await fetchFile(dataUrl);
    await ffmpeg.writeFile(`frame_${frameIndex}.png`, fileData);

    const progressRatio = 0.15 + (i / totalFrames) * 0.55; // 15% to 70%
    onProgress?.({
      ratio: progressRatio,
      stage: `Rendering frame ${i + 1} of ${totalFrames} (${Math.round((i + 1) / totalFrames * 100)}%)...`,
    });

    // Short pause for frame DOM rendering cycle
    await new Promise((r) => setTimeout(r, Math.min(frameIntervalMs, 50)));
  }

  onProgress?.({ ratio: 0.75, stage: 'Stitching H.264 MP4 video stream...' });

  // Execute FFmpeg command to compile PNG image sequence into MP4
  // -framerate 10 -i frame_%04d.png -c:v libx264 -pix_fmt yuv420p output.mp4
  await ffmpeg.exec([
    '-framerate',
    String(fps),
    '-i',
    'frame_%04d.png',
    '-c:v',
    'libx264',
    '-pix_fmt',
    'yuv420p',
    'output.mp4',
  ]);

  onProgress?.({ ratio: 0.95, stage: 'Finalizing MP4 file buffer...' });

  const data = await ffmpeg.readFile('output.mp4');
  const uint8Data = new Uint8Array(data as Uint8Array);
  const blob = new Blob([uint8Data.buffer], { type: 'video/mp4' });

  onProgress?.({ ratio: 1.0, stage: 'Export Complete!' });

  return blob;
}
