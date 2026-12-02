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
The supplied model is stored at assets/neon-orbit-globe.glb. globe.js renders its original indexed mesh geometry with an independent Canvas 2D software depth buffer, vertex colors and simplified emissive materials. It does not require a CDN or WebGL. This renderer is intentionally scoped to the current model's non-interleaved, untextured triangle meshes, not arbitrary glTF models. Left mouse drag rotates horizontally and vertically; arrow keys and horizontal touch gestures are supported. Automatic rotation resumes immediately on pointer release or keyboard input, easing to 12° per second over 350 ms from the user-selected orientation, without snapping back. It respects reduced motion and pauses offscreen. The original PNG remains a fallback with a visible status if the GLB fails to load. Rendering may differ slightly from a full PBR engine. Local Chromium fixture tested with the uploaded GLB; deployed website not independently tested.

## Floating card effects
Card surfaces, mini-grid blocks and the CTA panel have layered depth shadows and directional highlights. On desktop with a fine pointer, main cards and panels float by up to 4px while visible; hovered surfaces lift and tilt by up to 6 degrees (3 degrees for large panels). Motion stops when reduced motion is requested, and touch devices retain static depth effects. The globe area is excluded from tilt interaction so pointer capture and auto-orbit remain independent. No card sizes, artwork or GLB renderer were changed. Live deployment and browser visuals have not been independently verified.

## Cinematic scroll effects
Native scrolling drives hero artwork zoom (up to 28%) and slower artwork drift; section artwork has independent parallax. Headings and cards approach their natural Figma sizes as they enter the viewport. The globe has a separate entrance zoom, locked during pointer interaction; its GLB renderer and rotation are unchanged. The CTA background zooms behind stable text; Proven Results is excluded from parallax. Mobile motion amplitude is halved, and reduced-motion users see the original static layout. Scroll updates are coalesced into animation frames; no external animation library, scroll trapping or layout changes. Deployment and visual interaction still require browser verification.

### Challenges Earth zoom
The half-globe background in Customer Service Is No Longer Scalable uses a reversible scroll-driven zoom pulse, from 100% on entry to 140% at viewport center and back to 100% on exit (120% maximum on mobile). The artwork stays clipped to its original bounds; foreground card layout and all existing floating, tilt and GLB controls are unchanged. Reduced motion retains the original static artwork. Scroll curve checked numerically; browser visuals not independently verified.

## Proven Results reactive background video
Uses assets/results.mp4 as a muted inline looping background. While visible and idle, native playback runs at 1x; downward scrolling switches to native 2x playback; upward scrolling pauses native playback and seeks backwards at a target rate of 2x using a wall clock and wraparound. After 260 ms without scrolling, normal 1x playback resumes from the current frame. The video pauses offscreen or in hidden tabs, loads near the section, and retains results.png as the static fallback for reduced motion or media failure. Reverse frame smoothness depends on encoding, keyframe interval, decoder and connection; browser playback has not been independently verified.

Proven Results is excluded from floating, hover tilt, dynamic lighting and scroll parallax. Its original foreground and fixed video crop remain static while the video retains 1x autoplay, 2x forward and 2x reverse scroll response. Other sections keep their existing animation effects.
