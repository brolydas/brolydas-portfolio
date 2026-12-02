# Design & Intelligence portfolio

The main homepage is built with Next.js 16, React 19 and the cursor assembly animation adapted from the user-supplied Crew Colour hero. The homepage source is in demos/crew-colour/src; this folder name is retained from the original visual trial. The static export replaces _site/index.html. The /crew-colour URL is an alias for the same personalised portfolio.

Design presents Broly Das's interface, creative development and motion projects. Intelligence presents Tharun Rongala's retrieval, machine learning and vision projects. Gloock, Onest and Spline Sans Mono are retained from the supplied reference. The Design palette is forest/citron; Intelligence is graphite/cobalt.

The cyberpunk character is an original, generated illustration used temporarily at the user's request. It is not a portrait of either portfolio owner. The transparent source PNG lives in assets/hero; the build creates an optimised WebP. There are no demo awards, fictional clients, fabricated statistics or testimonials.

## Build

Use Node.js 22 or newer and run npm run build from the repository root. It builds the existing Motion Canvas composition, installs the locked homepage dependencies, prepares the character asset and assembles the complete static website in _site. Serve _site with a static HTTP server.

Existing project pages, labs, tools, games and archive routes are retained. Project data is in demos/crew-colour/src/data/projects.ts; identity and copy are in src/data/site.ts. The older root index.html is retained as legacy source; the published homepage comes from the Next.js static export.

## Interaction

Twenty decorative role-labelled cursors assemble the hero. Skip and replay are available. Mode changes cancel an unfinished build cleanly. Pause and operating-system reduced motion retain the complete page; on phones, replay and motion settings are in Menu. Navigation targets working sections, and the project stage supports native scroll, reverse scrolling and keyboard dialogs.

The existing Vercel preview requires project sign-in. Reviewed screenshots and recordings are saved under docs/previews.

Reference supplied by the user: https://smartduke.studio/templates/crew-colour
