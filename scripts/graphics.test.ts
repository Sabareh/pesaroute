import assert from "node:assert/strict";
import test from "node:test";
import land from "../shared/graphics/land-points.json";
import { createGLVisual } from "../shared/graphics/glRenderer";

test("land geometry contains thousands of finite, normalized surface points", () => {
  assert.ok(land.length / 3 > 10000);
  assert.equal(land.length % 3, 0);
  for (let i = 0; i < land.length; i += 3) {
    assert.ok(
      Math.abs(Math.hypot(land[i], land[i + 1], land[i + 2]) - 1) < 0.00002,
    );
  }
});

function near(lat: number, lon: number) {
  const rad = Math.PI / 180;
  const target = [
    Math.cos(lat * rad) * Math.sin(lon * rad),
    Math.sin(lat * rad),
    Math.cos(lat * rad) * Math.cos(lon * rad),
  ];
  let closest = Infinity;
  for (let i = 0; i < land.length; i += 3)
    closest = Math.min(
      closest,
      Math.hypot(
        land[i] - target[0],
        land[i + 1] - target[1],
        land[i + 2] - target[2],
      ),
    );
  return closest;
}
test("geographic mask contains Africa, Australia and South America, not open oceans", () => {
  for (const [lat, lon] of [
    [0, 37],
    [-25, 135],
    [-10, -60],
  ])
    assert.ok(near(lat, lon) < 0.03);
  for (const [lat, lon] of [
    [0, -140],
    [0, -30],
    [-35, 80],
  ])
    assert.ok(near(lat, lon) > 0.1);
});

function mockGL(compiles = true) {
  const calls: Record<string, unknown[][]> = {};
  const constants = {
    VERTEX_SHADER: 35633,
    FRAGMENT_SHADER: 35632,
    COMPILE_STATUS: 35713,
    LINK_STATUS: 35714,
    ARRAY_BUFFER: 34962,
    STATIC_DRAW: 35044,
    FLOAT: 5126,
    COLOR_BUFFER_BIT: 16384,
    BLEND: 3042,
    SRC_ALPHA: 770,
    ONE: 1,
    TRIANGLES: 4,
    POINTS: 0,
  };
  const gl = new Proxy(constants, {
    get(target, name: string) {
      if (name in target) return target[name as keyof typeof target];
      return (...args: unknown[]) => {
        (calls[name] ??= []).push(args);
        if (name === "getShaderParameter") return compiles;
        if (name === "getProgramParameter") return true;
        if (name === "getAttribLocation") return 0;
        return {};
      };
    },
  }) as unknown as WebGLRenderingContext;
  return { gl, calls };
}
test("fluid renderer updates aspect and time without reallocating geometry", () => {
  const { gl, calls } = mockGL();
  const scene = createGLVisual(gl, "fluid");
  scene.render(0, 800, 400);
  scene.render(1, 390, 120);
  assert.deepEqual(calls.viewport, [
    [0, 0, 800, 400],
    [0, 0, 390, 120],
  ]);
  assert.equal(calls.bufferData.length, 1);
  assert.deepEqual(calls.drawArrays, [
    [4, 0, 3],
    [4, 0, 3],
  ]);
  scene.dispose();
  assert.equal(calls.deleteShader.length, 2);
  assert.equal(calls.deleteBuffer.length, 1);
  assert.equal(calls.deleteProgram.length, 1);
});
test("particle renderer draws the geographic data as points", () => {
  const { gl, calls } = mockGL();
  const scene = createGLVisual(gl, "globe", land);
  scene.render(0, 390, 330, 0, -0.55, 2);
  assert.deepEqual(calls.drawArrays, [[0, 0, land.length / 3]]);
  scene.dispose();
});
test("shader failure releases allocated resources for the fallback", () => {
  const { gl, calls } = mockGL(false);
  assert.throws(() => createGLVisual(gl, "fluid"));
  assert.equal(calls.deleteShader.length, 1);
  assert.equal(calls.deleteProgram.length, 1);
  assert.equal(calls.deleteBuffer.length, 1);
});
