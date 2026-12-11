# UXCraft / MotionSites reference study and implementation

Scope: UXCraft home, ui-ux-lab.html and the identical ui-zoo.html alias. Portfolio and Food Club are separate work.

## Reference inspection

Inspected https://motionsites.ai/ live and the supplied Craftwork recording. Captured full-page reference screenshots at 1440, 768 and 390 pixels. Automated hover inspection covered visible links and buttons. Opened and inspected the mobile menu. The recording was downloaded outside the project, extracted to 2,240 temporary PNG frames at 30 fps (864 px wide), inspected in ordered contact sheets, and removed from the runner after the study. Opening-frame contact sheet samples every five frames across 0–1.5 seconds. Whole-recording contact sheet samples every five seconds.

The current live page has a Black Friday campaign; the supplied recording shows the preceding home page and visits to other pages. The recording's hero is mostly static while gallery objects animate. These are different page versions, not responsive differences.

Home sections, top to bottom:
- Navigation (current page: Sites/Dashboards, MCP, Backgrounds, Academy, Studio, 3D, Affiliate, Submit, Contact, Search, Sign up).
- Compact uppercase hero, short supporting text and CTA.
- Featured/Popular/Recent selector, horizontally scrolling categories and pricing filter.
- Four-column desktop, two-column tablet/mobile gallery with variable preview heights and names/categories beneath.
- Loading control and legal/social footer.
The current parity-pricing strip and Black Friday campaign/banner are promotional layers.

Navigation destinations: /mcp, /backgrounds, /academy, studio.motionsites.ai, /3d-websites, /affiliates, /public-contact, /auth. The hero CTA links to /unlimited. Submit opens an interaction rather than a normal navigation link. Legal links: /terms, /privacy, /cookie-policy, /refund-policy. The recording additionally shows MCP setup, background library, Academy, Restyle, 3D, affiliate, submission form and contact views.

## Values read from rendered CSS and CSSOM

Source stylesheet: /assets/styles-BjnZktld.css; module entry: /assets/index-CDNtUvD0.js.
- Body: #121212 background, #f5f5f5 text, system sans, 16px/24px.
- Nav: Geist, 400, 15px/22.5px; muted rgba(236,236,236,.65).
- Current hero: Roboto Flex, 800, 72px / 68.4px on desktop; 44px / 41.8px mobile; letter spacing -.04em.
- Surface tokens: #292929 card/popover, #303030 secondary/border, #ababab muted text, #1a40ff primary.
- Default radius token 16px; visible preview wrapper 20px; reference controls use rounded-full.
- Gallery gap 12px in the inspected layout; card preview margin-bottom 12px.
- Hero CTA 56px height, 18px/28px semibold, padding 8px 32px.
- Category control 14px/20px, weight 500, padding 6px 20px.

Actual measured motion:
- Card hover: transform none to translateY(-4px), 300ms ease-out.
- Preview poster/video crossfade: opacity 0 to 1, 300ms cubic-bezier(.4,0,.2,1).
- Link/control opacity and colour transitions: 150ms cubic-bezier(.4,0,.2,1).
- Site previews contain authored looping video motion; video scenes are not all the same duration or easing.
- Mobile menu opens on click; no invented timing is assigned where a stable animation was not observed.

The site stylesheet contains additional animations used across its other pages. They were not treated as proof that those effects run on the home page. Exact internal timings of the current campaign background and every individual preview recording were not determined.

## Existing system reused

Buildless semantic HTML/CSS/JavaScript; no framework migration or added dependencies. Existing DM Sans body / Space Grotesk heading families, lab dark/light surface tokens, lab-button, lab-field, lab-dialog, lab-mega disclosure navigation, saved-study storage, catalog data, filtering, pagination, copying and detail views remain. Existing local Motion UMD and Three.js r149 are used.

CSS for the retired cinematic home hero and its controller are removed from these two entry points. Their files remain for any other consumers. Old homepage type/workflow promotional sections are replaced by the direct visual gallery. The Creative Studio itself and all other tools remain accessible.

## Added shared tokens

css/uxcraft.css adds scoped homepage dimensions: --uc-max 1400px, edge 24px (16px on mobile), gap 16px (12px mobile), preview radius 16px (12px mobile), control radius 6px, a 4–80px spacing scale, text sizes 12/14/16/18 and hero 72/44px, heading line-height .95 and tracking -.04em.

Motion tokens: --uc-fast .15s, --uc-hover .3s, --uc-enter .64s, --uc-stagger .075s, --uc-cycle 8s, --uc-ease cubic-bezier(.16,1,.3,1).
Art-only tokens: copper #ed794c, copper dark #8e3e20, charcoal #141619, tile #23262b, off-white #eef0ef, red #cb4435, blue #2548a9, mint #afcdbf, green #284d43, grey #c7cbd0, transparent white #ffffff26. Preview shadows are centralized as --uc-art-shadow. Page surfaces continue using existing --lab-* tokens.

## Original motion implementation

- Load: headline lines translate 28px and fade into place once over 640ms, stagger 75ms, shared ease.
- Hero: a procedural Three.js field of hinged tiles turns in an eight-second diagonal wave. Pointer proximity lifts/turns nearby tiles. Scroll position changes field angle and vertical position directly; no long pin or scroll hijacking.
- Hover: experiment links lift 4px over 300ms; controls lift 2px over 150ms; active press scale .985.
- Gallery: original fan, kinetic type, spatial archive, colour bars, orbit planes, turning letterform ornament, shutters, prototype screen, translucent sheets, helix, geometric game pieces and graphic composition. Eight-second cycles, rotating type ornament 16 seconds. CSS animations only transform; no layout-property animation.
- Global pause, reduced-motion preference, visibility and viewport observers stop automatic work. WebGL has a CSS grid fallback. Original preview art and destination links are present without JavaScript; the searchable catalog retains its explicit no-JS data-manifest link.

## Content and deliberate differences

No MotionSites branding, copy, media or illustrations are used in the product. Existing project screenshots are reused as assets, combined with original CSS compositions. No paid tier, account, fake reviews, fabricated popularity counts or sale campaign is invented.

Retained the user's existing restrictions: solid text, no purple gradient or glow, no hero eyebrow pill, square controls, no scroll-triggered section fading. Therefore this adaptation uses copper rather than the live magenta campaign, two useful actions rather than the reference's subscription CTA, and existing Space Grotesk/DM Sans rather than adding Roboto Flex/Geist.

No replacement placeholder photography is required. The small illustrative travel prototype inside one preview is decorative; its destination opens the working prototype editor. Gallery previews introduce the destination tools rather than representing exported editable templates of every pictured sculpture. No Blender asset was produced or claimed.

## Verification

Reference study: Actions run 47478723771 succeeded. Implementation browser checks capture each hero, full home page, hover gallery and library at matching widths, and check mobile menu, filters, native destinations, WebGL updates, scroll linkage, pause, reduced motion, no-JS links, no overflow at 320/360/390/768/1440, and uncaught errors. The existing full design-labs suite continues to cover catalog saving/copy, source exports and the other tools.

## Additional guide review

Matched the newly supplied skill-folder names against public MengTo/Skills source guides for background WebGL, authored websites, animation performance and design quality. Used the background contrast and motion/cleanup checks. Retained the project's Motion runtime and native scrolling as the user requested, rather than introducing GSAP or a smooth-scroll dependency solely to satisfy a generic recipe. The image-first grid guide explicitly describes an immersive photo stage rather than a gallery, so it was not imposed on this page. Local installed revisions could not be read in this session; the public guidance was reviewed instead.
