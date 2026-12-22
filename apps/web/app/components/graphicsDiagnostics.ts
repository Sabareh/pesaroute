// Development-only, bounded framebuffer probes for nonblank/motion checks.
export function probeFrame(
  gl: WebGLRenderingContext | WebGL2RenderingContext,
  canvas: HTMLCanvasElement,
) {
  let checksum = 2166136261;
  let lit = 0;
  const size = Math.min(48, gl.drawingBufferWidth, gl.drawingBufferHeight);
  if (!size) return;
  const pixels = new Uint8Array(size * size * 4);
  for (const [x, y] of [
    [0.35, 0.35],
    [0.5, 0.5],
    [0.65, 0.65],
    [0.35, 0.65],
    [0.65, 0.35],
  ]) {
    gl.readPixels(
      Math.floor((gl.drawingBufferWidth - size) * x),
      Math.floor((gl.drawingBufferHeight - size) * y),
      size,
      size,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      pixels,
    );
    for (let i = 0; i < pixels.length; i += 4) {
      if (pixels[i] + pixels[i + 1] + pixels[i + 2] > 100) lit++;
      checksum = Math.imul(
        checksum ^ (pixels[i] + pixels[i + 1] * 3 + pixels[i + 2] * 7),
        16777619,
      );
    }
  }
  canvas.dataset.pixelLit = String(lit);
  canvas.dataset.pixelHash = String(checksum >>> 0);
}
