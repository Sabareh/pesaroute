import {
  fluidFragmentShader,
  fluidVertexShader,
  globeFragmentShader,
  nativeGlobeVertexShader,
} from "./shaders";

export type VisualKind = "fluid" | "globe";

export function createGLVisual(
  gl: WebGLRenderingContext,
  kind: VisualKind,
  points?: number[],
) {
  const shaders: WebGLShader[] = [];
  const program = gl.createProgram();
  const buffer = gl.createBuffer();
  if (!program || !buffer) throw new Error("Graphics allocation unavailable");
  function dispose() {
    gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
    shaders.forEach((shader) => gl.deleteShader(shader));
  }
  try {
    for (const [type, source] of [
      [
        gl.VERTEX_SHADER,
        kind === "fluid" ? fluidVertexShader : nativeGlobeVertexShader,
      ],
      [
        gl.FRAGMENT_SHADER,
        kind === "fluid" ? fluidFragmentShader : globeFragmentShader,
      ],
    ] as const) {
      const shader = gl.createShader(type);
      if (!shader) throw new Error("Shader unavailable");
      shaders.push(shader);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
        throw new Error(
          gl.getShaderInfoLog(shader) || "Shader compilation failed",
        );
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
      throw new Error("Shader linking failed");
  } catch (error) {
    dispose();
    throw error;
  }
  const vertices = kind === "fluid" ? [-1, -1, 3, -1, -1, 3] : points || [];
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "position");
  const uniforms = Object.fromEntries(
    [
      "uTime",
      "uAspect",
      "uTone",
      "uRotation",
      "uPointScale",
      "uAmbient",
      "uLight",
      "uLightDirection",
    ].map((name) => [name, gl.getUniformLocation(program, name)]),
  );
  return {
    dispose,
    render(
      time: number,
      width: number,
      height: number,
      tone = 0,
      rotation = -0.55,
      pixelRatio = 1,
    ) {
      gl.viewport(0, 0, width, height);
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.enableVertexAttribArray(position);
      gl.vertexAttribPointer(
        position,
        kind === "fluid" ? 2 : 3,
        gl.FLOAT,
        false,
        0,
        0,
      );
      gl.uniform1f(uniforms.uTime, time);
      gl.uniform1f(uniforms.uAspect, width / Math.max(1, height));
      gl.uniform1f(uniforms.uTone, tone);
      gl.uniform1f(uniforms.uRotation, rotation);
      gl.uniform1f(uniforms.uPointScale, 7 * pixelRatio);
      gl.uniform3f(uniforms.uAmbient, 0.62, 0.56, 1);
      gl.uniform3f(uniforms.uLight, 0.45, 0.8, 1);
      gl.uniform3f(uniforms.uLightDirection, -0.44, 0.55, 0.71);
      gl.clearColor(0.02, 0.04, 0.09, kind === "fluid" ? 0 : 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (kind === "globe") {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
      }
      gl.drawArrays(
        kind === "fluid" ? gl.TRIANGLES : gl.POINTS,
        0,
        vertices.length / (kind === "fluid" ? 2 : 3),
      );
    },
  };
}
