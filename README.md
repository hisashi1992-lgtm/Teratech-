# TeraTech website
Responsive static implementation of [Website / Desktop / Home / 3D Vector Edition](https://www.figma.com/design/HZEBv1zBwl9SSbMp1zIuw0/Latest-Tera-tech-Website?node-id=98-33).

## Run
Open `index.html` in a browser, or serve this folder with `python3 -m http.server 8000` and open http://localhost:8000. No dependencies or build step. For GitHub Pages select the main branch and / (root) in Settings > Pages. Vercel can deploy this as a static site.

## Design
Eight homepage sections, desktop/mobile responsive grids, local Figma SVG vector artwork, isolated exported background artwork, glass number blocks, accessible navigation and modal controls. The AI core SVG is retained in assets for future use; the visible globe matches the current Figma preview. Inter is used when available locally, with Arial fallback.

Desktop fidelity pass: frame 98:33 is the source of truth (1280 × 5404.79). Desktop section bounds, hero and section artwork coordinates, navigation, card geometry, CTA and six-column footer follow the Figma layout. Existing local artwork and modal behavior are retained. Browser screenshot comparison and exact asset equivalence have not been verified.

## Integration status
Demo responses are illustrative, not live AI. Login, contact, careers, and legal actions explicitly indicate missing backend or content; no data is collected. Marketing metrics, testimonial, copyright year and copy are carried over from the supplied mockup and must be verified by the business before publishing. No deployment or live backend is configured here.

## Live 3D globe
The supplied `neon-orbit-globe.glb` is stored at `assets/neon-orbit-globe.glb`. The AI Solution globe uses model-viewer 4.2.0 via a pinned CDN, automatically rotates at 12 degrees per second, and respects reduced motion. The original PNG is shown if the GLB or viewer cannot load. Hold the left mouse button over the globe and drag horizontally or vertically to orbit using explicit pointer capture and cameraOrbit updates. Native touch and keyboard orbit controls are retained. Automatic rotation pauses while dragging and resumes after 2.5 seconds of inactivity (unless reduced motion is enabled). The original PNG fallback is not interactive. Zoom and pan are disabled to preserve the design and normal page scrolling. The GLB is present on main.
