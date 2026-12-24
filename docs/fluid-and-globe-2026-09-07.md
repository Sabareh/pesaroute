# Fluid Colour and Particle Geography

## Reference and scope

The user explicitly requested a noise-driven liquid gradient and a Three.js land-particle globe. Stripe remains the compositional reference, not a source of copied code or assets. This pass revisited [Stripe Startups](https://stripe.com/startups) and selected its "Some code" product presentation; previous [Elements](https://stripe.com/payments/elements) studies informed stable controls around changing artifacts. The supplied screenshots establish the colour and geography direction. No claim is made that this code reproduces Stripe's proprietary shader.

PesaRoute remains Kenyan investment education. The new global section explains currency, access and source questions, not brokerage access or global product coverage. No accounts, money movement, tracking or financial APIs were added.

## Runnable components

- `shared/graphics/shaders.ts`: complete vertex/fragment shader strings, including original 3D Perlin gradient noise, domain warping, five-colour blends and point lighting.
- `shared/graphics/glRenderer.ts`: shared raw WebGL renderer, allocation/compile failure cleanup, dimensions and uniform updates.
- `apps/web/app/components/FluidGradient.tsx`: responsive WebGL canvas, lazy initialization, container/DPR resize, finite or continuous playback and context-loss fallback.
- `apps/web/app/components/ParticleGlobeScene.ts`: Three.js BufferGeometry/Points, perspective camera, ambient/directional light inputs, custom shaded circular point sprites and rotation.
- `apps/web/app/components/ParticleGlobe.tsx`: accessible controls, lazy import, poster, visibility and motion policy.
- `apps/mobile/src/components/NativeVisual.tsx`: Expo GL equivalent using the same shader/land data, explicit Play, pause/rotate/reset, AppState and viewport gating, resize redraw and initialization fallback. Native projection is raw GL, not Three.js.

Use `<ColorRibbon />` for a controlled narrative transition, `<ColorRibbon variant="accent" tone="cool" />` for finite working-page colour, and `<ParticleGlobe />` for geographic learning context. Neither component accepts or transmits user financial data. All artwork and geographic data are bundled locally.

Web integration: Home, Learn, Markets, Simulate, Land, Pricing and Methodology through ColorRibbon; Home and global/ETF/diaspora learning-track pages through ParticleGlobe. Native integration: fluid colour on Home/Learn/Marketplace, globe on Home/Learn. The quiet native Simulators strip remains unchanged.

## Asset provenance

- Land geometry: [Natural Earth 110m land GeoJSON](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_110m_land.geojson).
- License: [Natural Earth public-domain terms](https://www.naturalearthdata.com/about/terms-of-use/).
- Generator: `node scripts/generate-globe.mjs`, run from the repo root with web dependencies installed. It fetches land polygons, samples latitude-adjusted longitude spacing, excludes polygon holes, and projects surviving samples to the unit sphere.
- Output: `shared/graphics/land-points.json`, 10,774 points, approximately 266KB uncompressed. Coarse 110m geography is illustrative, not a boundary or navigation authority.
- Static poster: original code rendering of those coordinates, 800 x 640 WebP, 42,456 bytes, bundled separately in web public and mobile assets.
- Shader: original project code, no Stripe image, texture, proprietary font or copied source.

Native rendering uses the SDK-matched `expo-gl ~16.0.10`. See [Expo GL documentation](https://docs.expo.dev/versions/v54.0.0/sdk/gl-view/) for device support and remote-debugging limits. The Metro watch folder includes only the new shared directory.

## Motion and resource contract

- Web shader: DPR up to 2, 1.8M maximum drawing-buffer pixels, ResizeObserver, no layout-driving animation.
- Web globe: DPR up to 2, one point geometry/draw object, lazily loaded, no solid ocean mesh or bloom postprocessing.
- Motion stops offscreen and in hidden documents. Native measures visibility only during requested playback and stops rendering when backgrounded.
- Web reduced-motion/data-saving users receive still colour or the globe poster; globe playback can be explicitly requested. Native always starts still, including on devices whose motion preference is unavailable.
- Web accent/stage passes end after 900ms; continuous web transitions and all user-started native motion expose Pause.
- Graphics never delay forms or hide explanatory text. Static maps carry a geographic-illustration caption; errors do not claim a completed check.

## Verification

- Web lint and TypeScript checks passed; optimized Next build completed with 139 generated static pages.
- Mobile TypeScript and Expo dependency checks passed. All 28 existing mobile logic tests passed.
- Eight existing editorial tests plus five new graphics tests passed: normalized land geometry, expected continents/empty ocean locations, resize/uniform updates, point drawing and failed-shader cleanup.
- Expo export completed for Android, iOS and web at `artifacts/graphics-native-export-2026-09-07` (generated locally, not kept in Git). These are JS/Hermes exports, not signed APK/IPA builds or physical-device validation.
- Browser inspection covered web at 1440px/390px and Expo-web at 390px/820px. Globe was nonblank, fully framed, rotating and controllable; no horizontal page overflow on checked views. Fixed an Expo poster-size overflow and paused-resize redraw issue, and removed a duplicated native colour band.
- Development-only bounded framebuffer probes confirm nonblank rendered web canvases; they do not run in production. Visual screenshots were inspected inline, not exported as a complete route capture library.
- No physical Android/iOS GPU, Retina hardware, screen-reader, OS reduced-motion toggle, battery, or sustained-frame-rate certification. Safeguards are implemented, not substituted for those tests.
- The npm install reported 17 mobile dependency audit findings (8 moderate, 9 high). This graphics task did not force dependency upgrades or resolve that separate security backlog.

## Local preview

Web: `http://localhost:3000/` and `http://localhost:3000/#global-learning`.
Mobile browser preview: `http://localhost:8081/`; continue anonymously, then use the labelled Play controls. Use Expo Go or a development build for actual Android/iOS rendering checks.
