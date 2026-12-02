# Personalised portfolio homepage

This Next.js application is now the main portfolio homepage. The directory name is retained from the original Crew Colour trial.

Gloock, Onest and Spline Sans Mono, the portrait/name composition and the cursor assembly engine are retained from the user-supplied reference. The identities, copy, notes, palette, navigation and project/contact flow are personalised. The original generated cyberpunk illustration is temporary, as requested by the user.

The homepage exports to the root of _site through the repository's npm run build. /crew-colour is a compatibility alias for the same personal portfolio. Existing project application and archive routes are preserved.

The illustration source is in ../../assets/hero/cyberpunk-character.png. The root build optimises it to public/hero-character.webp before Next.js exports the page. Identity and copy are in src/data/site.ts; homepage project data is in src/data/projects.ts.

The supplied animation source is credited to the user-provided Crew Colour opening-section prompt: https://smartduke.studio/templates/crew-colour . The main portfolio no longer uses its demo portrait, fictional awards or sample identity.
