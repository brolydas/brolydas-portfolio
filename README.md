# Broly Das — Games, Design & Machine Intelligence

An illustrated portfolio for games, AI exploration and interactive systems. The homepage combines an original engraved observatory, a scroll-driven architectural threshold, selectable project dossiers and a small deterministic agent demonstration.

## Source

- `demos/crew-colour/src/components/Archive.tsx`: homepage content and interactions. The historical app directory name is retained for build compatibility.
- `demos/crew-colour/src/app/archive.css`: responsive design and static fallbacks.
- `assets/archive/portal.webp`: original generated concept artwork.
- `docs/GAMING-AI-DIRECTION.md`: art direction, provenance and scope.

The homepage uses Next.js 16, React 19, GSAP ScrollTrigger and Lenis. Existing project pages and lab routes remain available. No Three.js is required for this version.

## Build and preview

With Node.js 22 or later, run `npm run build` from the repository root. The existing build installs homepage dependencies, builds Motion Canvas and assembles all routes in `_site`. Serve `_site` using a static HTTP server: `python -m http.server 8765 --directory _site`.

For development, run the root build to prepare public assets, then `npm run dev --prefix demos/crew-colour`.

## Behaviour

Project filters and cards update the inspection panel. Dossiers open in a native dialog with Escape dismissal. The beacon switches the illustrative agent between patrol and investigate. Mobile navigation has an explicit menu control. Pause motion and operating-system reduced motion bypass animated scrolling. Below 801px, the architectural passage becomes an ordinary unpinned section.

Contact links to the confirmed GitHub profile. Dedicated game-testing reports and game-AI case studies should be added when completed; the page does not invent client work or performance scores.
