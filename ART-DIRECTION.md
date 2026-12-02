service / creative technology portfolio
Concept: One practice, two states of mind. A virtual gallery turns the portfolio into a place, with a reversible scroll-driven visit through project installations.
Creative authority: self-authored under the user's explicit creative delegation. Existing names, emails and projects are retained from the repository.
Audience: prospective clients and collaborators assessing interface design, creative development and AI work.
System: near-black #101010, white #f7f7f7, signal red #f0442d. Nohemi from the existing repository, Arial fallback. Square project frames, 12-column desktop grid, 44px touch controls. Glass is limited to the navigation/control dock.
Hero: an original layered coastal illustration inspired by the supplied Petrel reference. A detailed sailing ship in Design becomes a futuristic hydrofoil in Intelligence; the harbour also changes into an observatory skyline. Native scroll moves the foreground, waves, coast and sky at different speeds, then reveals the selected project. Every mode change advances spring, summer, autumn and winter, changing foliage, water, sky and snow. The illustration is SVG, with no WebGL runtime or external assets required. Mobile uses a deliberate portrait crop. Pause and reduced motion retain a static, fully coloured scene.
Work: a sticky project stage has a stacked-paper handoff controlled by native scroll. Each project carries its existing problem and approach; links open the working project.
Bright moment: a vermilion sail draws the eye to the vessel, followed by Pepper Club's red project field.
About: open editorial text and expandable capability rows, without card grids or invented claims.
Contact: a clean typographic closing with email and GitHub. The village animation is removed from both portfolio modes.
Motion: a bounded, skippable introduction; native scroll parallax; reversible project handoff; continuous 1.25-second vessel, scenery and season blends. The organic ink mask and its overlay canvas are removed; the separate archive also uses a smooth palette change. No scroll hijacking, spring bounce, decorative counters or section fades.
Fallbacks: static project artwork and stacked projects with reduced motion; immediate theme update with reduced motion. Keep the native scroll position and keyboard focus.
Original project pages remain intact. Existing image assets are used; missing binary assets in recovered source are served by the original portfolio origin in the local preview server.

References reviewed: MengTo/threeui Community source and renderer patterns, motionsites.ai, and Dribbble hero-section compositions. Scene and scroll choreography are original. The earlier prototype's vendored Three.js runtime is retained with its upstream MIT license; the final coastal homepage does not load it.

Iteration: Petrel was reviewed at three scroll positions in a real browser. Its defining effect is layered cut-paper scenery, not a WebGL camera tour. The portfolio adopts that motion language with original illustration, asymmetrical bold typography, a working two-person portfolio switch and four seasonal palettes. None of Petrel's source, copy or artwork is copied. Bottom contact animation remains removed.

Validation: final implementation commit ab0d25ce28900f2bf988477c2ad3e0795cc461ea passed the complete Design labs checks workflow, run 46897127602. Real browser captures of Design, Intelligence, Autumn, Winter and the phone layout are saved in docs/previews/coastal-voyage-*.jpg. The source is unchanged by this documentation/capture commit.
