import { mkdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const root = new URL("../", import.meta.url);
const source =
  "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_land.geojson";
const response = await fetch(source);
if (!response.ok)
  throw new Error(`Natural Earth download failed: ${response.status}`);
const data = await response.json();
const polygons = data.features.flatMap(({ geometry }) =>
  geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates,
);
function inRing(x, y, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i],
      [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi)
      inside = !inside;
  }
  return inside;
}
const regions = polygons.map((rings) => ({
  rings,
  minX: Math.min(...rings[0].map((p) => p[0])),
  maxX: Math.max(...rings[0].map((p) => p[0])),
  minY: Math.min(...rings[0].map((p) => p[1])),
  maxY: Math.max(...rings[0].map((p) => p[1])),
}));
const points = [];
for (let lat = -85; lat < 85; lat += 1.05) {
  const latitude = (lat * Math.PI) / 180;
  const step = 1.05 / Math.cos(latitude);
  for (let lon = -180; lon < 180; lon += step) {
    if (
      !regions.some(
        (r) =>
          lon >= r.minX &&
          lon <= r.maxX &&
          lat >= r.minY &&
          lat <= r.maxY &&
          inRing(lon, lat, r.rings[0]) &&
          !r.rings.slice(1).some((h) => inRing(lon, lat, h)),
      )
    )
      continue;
    const longitude = (lon * Math.PI) / 180;
    points.push(
      ...[
        Math.cos(latitude) * Math.sin(longitude),
        Math.sin(latitude),
        Math.cos(latitude) * Math.cos(longitude),
      ].map((n) => Number(n.toFixed(5))),
    );
  }
}
await mkdir(new URL("shared/graphics/", root), { recursive: true });
await writeFile(
  new URL("shared/graphics/land-points.json", root),
  JSON.stringify(points) + "\n",
);
// A data-derived raster poster remains visible before GL and when motion is off.
const circles = [];
for (let i = 0; i < points.length; i += 3) {
  const [x, y, z] = points.slice(i, i + 3),
    c = Math.cos(-0.55),
    s = Math.sin(-0.55);
  const px = c * x + s * z,
    py = Math.cos(-0.12) * y - Math.sin(-0.12) * (-s * x + c * z),
    pz = Math.sin(-0.12) * y + Math.cos(-0.12) * (-s * x + c * z);
  if (pz < 0.04) continue;
  const scale = 650 / (3.5 - pz);
  circles.push(
    `<circle cx="${(400 + px * scale).toFixed(2)}" cy="${(320 - py * scale).toFixed(2)}" r="1.6" fill="${py > 0 ? "#72d5ff" : "#a592ff"}" opacity="${Math.min(1, pz * 3).toFixed(2)}"/>`,
  );
}
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="640"><rect width="800" height="640" fill="#050a17"/>${circles.join("")}</svg>`;
const require = createRequire(new URL("apps/web/package.json", root));
const sharp = require("sharp");
const poster = await sharp(Buffer.from(svg)).webp({ quality: 90 }).toBuffer();
for (const path of [
  "apps/web/public/editorial/globe-land.webp",
  "apps/mobile/assets/editorial/globe-land.webp",
])
  await writeFile(new URL(path, root), poster);
console.log(
  JSON.stringify({
    source,
    particles: points.length / 3,
    bytes: JSON.stringify(points).length,
    posterBytes: poster.length,
    root: fileURLToPath(root),
  }),
);
