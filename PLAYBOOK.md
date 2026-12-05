# PLAYBOOK — Rahasia Angka Fibonacci di Alam

## 1. Medium, Visual Direction & Typography
- **Medium:** Vanilla Three.js (WebGL2) 3D stylized miniature diorama + transparent SVG/Canvas 2D overlay for golden geometry arcs, angle labels (`137.5°`), Fibonacci spiral curves, and clean title/subtitle typography.
- **Format:** `1280x720` @ `24 fps`.
- **Visual Direction:** Warm golden-hour botanist's workbench. Textured oak tabletop, terracotta specimen saucer, brass magnifying loupe, wooden ruler, sunflower head (layered petals + procedural phyllotaxis seeds), and a nautilus shell prop.
- **Typography:** Self-hosted / clean geometric sans-serif (`Inter` / system fallback) + serif accent for numbers (`137.5°`, `21`, `34`), crisp cream text (`#FFF8E7`) with subtle dark shadow for readability.
- **Color & Lighting Arc:**
  - Palette: Warm Oak (`#5C3D28`), Cream Parchment (`#F5ECD7`), Sunflower Gold (`#F4B41A`), Seed Umber (`#3A2618`), Leaf Sage (`#4A7C59`), Terracotta (`#C86D51`), Geometry Amber (`#FFD166`).
  - Lighting: Warm golden-hour directional key (`#FFE3B3`, soft shadow map) + cool sky bounce (`#9EBAD0`) + warm rim light. Subtle floating pollen/dust motes in the sunbeam.

## 2. Signature Shot & Transitions
- **Signature Shot:** Continuous macro-to-overhead reveal of 220 sunflower seeds blooming radially at `137.508°` (`golden angle`), then lighting up interlocking `21` clockwise and `34` counter-clockwise Fibonacci spiral arcs.
- **Transition Grammar:** Smooth camera dolly/orbit moves around the workbench; crisp mechanical reset for the `90°` failure demo; glowing geometric overlay wipes.

## 3. Custom Assets & Materials (Shared by `src/` & `audio/mix.py`)
- **Oak Workbench:** Procedural wood-grain canvas texture (`roughness 0.72`) -> warm wood tap/creak foley.
- **Sunflower Head:** Multi-part receptacle (`LatheGeometry`), layered outer/inner petals (`ExtrudeGeometry` with curvature), 220 instanced tapered seeds (`InstancedMesh`) -> soft organic leaf rustle + crisp wooden/seed *pop* ticks.
- **Brass Loupe & Geometry Overlay:** Brushed brass rim (`metalness 0.85, roughness 0.28`) + glowing amber SVG/2D arcs -> subtle metallic chime / compass click.
- **Nautilus Shell:** Procedural logarithmic spiral `TubeGeometry` with cream/terracotta bands -> warm resonant chime.

## 4. Sound Design Map
- **Ambience:** Warm sunlit garden/studio room tone (CC0 birds/breeze + soft warm room air), smoothly ducked under narration (`amount=0.50`).
- **Foley per Material:**
  - Seed pops (`dsp.py` wooden/organic marimba-like modal ticks, pitch-varied along spiral growth).
  - `90°` collision clatter (dull wooden thud + muted rattle).
  - `137.5°` angle lock (crisp brass compass click + warm harmonic chime).
  - Leaf & petal unfurl (CC0 dry leaves/brush rustle + soft air swell).
  - Final spiral glow (warm harmonic chord pad).
- **Intentional Silence:** `0.45s` quiet breath right before the `137.5°` golden angle reveal.

## 5. Storyboard / Action Beat Sheet *(VTT-locked, narration at +0.50s, total DUR = 36.5s)*

| Shot | Time (Film) | Framing & Camera | Subject Action | World Reaction | Ambient Motion | Audio |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| S1 Hook | `0.00–7.30s` | Medium-wide -> slow push-in to sunflower | Sunflower petals gently open; center seeds pulse subtly | Soft petal shadows shift on oak table | Sunbeam dust motes drift; distant leaves sway | Garden ambience + soft petal rustle + VO S1 |
| S2 Problem (`90°`) | `7.30–13.50s` | Overhead medium close-up | Seeds spawn at `90°` steps forming 4 crowded spokes with empty gaps | Seeds visibly bump/compress at spokes; red-amber warning lines | Dust motes; subtle camera micro-drift | Wooden clack/rattle on crowding + VO S2 |
| S3 Golden Angle | `13.50–19.20s` | Overhead macro, slight tilt | Brass arc snaps to `137.5°`; seeds regrow smoothly in tight spiral | Warm golden ring ripples outward as each seed locks | Golden motes rise softly from center | Brief silence -> brass click + ascending seed ticks + VO S3 |
| S4 Signature Spirals | `19.20–27.00s` | Overhead -> slow orbiting tilt | 220 seeds complete bloom; `21` CW & `34` CCW Fibonacci arcs trace over head | Selected spiral rows lift slightly & glow amber | Warm light rays shimmer across petals | Harmonic marimba cascade + chime + VO S4 |
| S5 Finale | `27.00–36.50s` | Pull-back wide diorama | Camera reveals nautilus shell & succulent on table with matching golden spirals | Warm golden-hour rim light blooms across all specimens | Dust motes & gentle leaf sway; lingering hold | Warm resolving chord + garden breeze + VO S5 |
