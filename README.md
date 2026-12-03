# TileForge

An interactive, fully client-side image-processing studio built from the supplied Java/JavaFX mini project. Upload an image, choose a filter, and watch worker results appear tile by tile. The original Java source is preserved under `java-reference/`.

## Run locally

Requires Node.js 20.19+ or 22.12+ and npm.

```sh
npm install
npm run dev
```

Open the Local URL printed by Vite. To create and serve a production build:

```sh
npm run build
npm run preview
```

## Features

- Local drag-and-drop/file upload, bundled sample from the Java project, six modular filters.
- Grayscale uses `Math.floor(0.2126 * R + 0.7152 * G + 0.0722 * B)`.
- Invert, sepia, 5×5 alpha-aware box blur, 25% brightness increase, and Sobel edge detection.
- Tile sizes 5–50 px and worker counts 1–16. Edge tiles preserve all pixels.
- Blur/edge tiles include a halo of neighboring source pixels to prevent seams.
- Bounded Web Worker pool, completion queue, frame-paced canvas rendering, real worker task history.
- Original, Result, Compare with draggable/keyboard slider, and Side by side views.
- PNG export, cancellation/reset, local errors, responsive mobile settings sheet, dark/light themes, reduced-motion support.
- Real benchmarks for 1, 2, 4, and 8 workers: median of three runs for each count.
- Images larger than 2000 px on either side are downscaled with a visible notice.

All image pixels stay in browser memory. There is no upload endpoint or image backend. Font files are requested from Google Fonts; system fonts provide a fallback. The static sample is served with the app. A private Sites deployment may require the owner's sign-in to access the page.

## Screenshots and design reference

![Original TileForge visual direction](docs/design-reference.png)

The implemented studio follows this design direction and includes a full hero, explainer, benchmark, and About section. The bundled Java sample image differs from the generated mountain photo in the concept.

## Structure

- `src/components/Controls.tsx`: source upload, filter choices, sliders, mobile sheet.
- `src/components/Preview.tsx`: canvas display, comparisons, progress, worker activity, export.
- `src/components/Benchmark.tsx`: accessible results table and Recharts visualization.
- `src/hooks/useStudio.ts`: image lifecycle, processing, render queue, cancellation, benchmarks.
- `src/filters/`: Strategy interface and one module per filter.
- `src/workers/WorkerPool.ts`: bounded pool with queued tasks and transferable pixel buffers.
- `src/workers/filter.worker.ts`: worker filtering and halo cropping.
- `src/utils/tiles.ts`: complete tile coverage and neighborhood extraction.
- `src/App.tsx`: page sections, metrics, theme, notices.

Tech: React, Vite, TypeScript, Tailwind CSS with custom CSS, Framer Motion, Recharts, Lucide, Canvas API, Web Workers.

## Mapping to Java

`ImageFilter` maps to the TypeScript `Filter` interface. `GreyScaleFilter` maps to `grayscale.ts`. The exact luminance formula and integer truncation are preserved; Java's TYPE_BYTE_GRAY color-model conversion is not emulated, so byte-for-byte Java raster parity is not claimed. Alpha is preserved in browser filters (blur averages premultiplied alpha).

`ImageProcessor` and its `ExecutorService` map to `WorkerPool`, with a configurable worker count instead of 100 fixed threads. Unlike the Java integer-division tile loops, the browser processes partial edge tiles. The Java code waits on Futures in submission order; the browser accepts results in completion order.

`ImageData` maps to a typed tile descriptor and transferable RGBA buffer. `DrawMultipleImagesOnCanvas` maps to the completion queue and requestAnimationFrame consumer. `FileImageIO` maps to the browser File API, image decoding, canvas pixel extraction, and PNG download.

## Benchmark interpretation

Each timed run starts before worker creation and includes main-thread tile extraction, pixel transfers, filtering, and receiving all results. Rendering and the intentionally paced visual reveal are excluded. Each worker-count result is the median of three fresh-pool runs, sequentially tested at 1, 2, 4, 8 workers. It is an end-to-end application measurement, not an isolated CPU kernel benchmark. The 1-worker baseline also runs off the main thread. Speedup is baseline time / measured time; values below 1 mean a slowdown. More workers are not always faster.

The selected-worker metric shows the latest measured processing time or matching benchmark median. If the selected count is not in the benchmark set, a comparative speedup is not shown. Changing the image, filter, tile size, or worker count resets stale results. Worker lanes show recent completed task IDs and the current task, not invented CPU utilization.

## Validation

```sh
npm test
npm run build
```

Tests cover exact grayscale values, alpha preservation, inversion/brightness, complete edge coverage, and whole-image versus tiled equivalence for all six filters at multiple tile sizes. Browser checks covered successful processing of all 5,184 sample tiles, comparison mode, a real 12-run benchmark, PNG download, mobile settings, theme switching, and console errors (none observed).

## GitHub Pages

1. Push the project to your GitHub repository.
2. In Settings → Pages, set the source to GitHub Actions.
3. Use a workflow that checks out the repo, sets up Node 22, runs `npm ci` and `npm run build`, then uploads `dist` using `actions/upload-pages-artifact@v3` and deploys using `actions/deploy-pages@v4`. Give the deployment job `pages: write` and `id-token: write` permissions and the `github-pages` environment.
4. Vite's `base: './'` makes the generated assets and workers usable under a repository subpath.

For Vercel, import the repository, choose Vite, use build command `npm run build`, and output directory `dist`. No environment variables or backend are needed.

For Sites, `.openai/hosting.json` records the private Site identity and static output directory. Do not reuse its project ID for a separate new Site.

## Original repository link

The original was provided as a ZIP, with no GitHub URL. The site's GitHub link is explicitly a topic/exploration link, not a fabricated project repository. Replace it with your real repository link when available.
