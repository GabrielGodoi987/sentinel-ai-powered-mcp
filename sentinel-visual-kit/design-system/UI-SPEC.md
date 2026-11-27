# UI specification — Sentinel / v1

## Brand
Builder + Educator. Futuristic dark technical, calm, precise, credible. The shield inside scanning brackets is a visual metaphor for incident investigation; it does not claim security protection. The standalone vector mark is a stylized reinterpretation of the cover artwork, not a pixel-exact extraction.

## Visual hierarchy
- H1: Space Grotesk, 28–32px / 1.2, semibold. H2: 18–24px. Body: Inter 14–16px / 1.5. Metadata: 12px. Code: IBM Plex Mono 12–14px.
- Use 8px spacing rhythm with 4px subdivisions. Panel padding 16–24px, page padding 24–32px desktop and 16px mobile.
- Decorative grid is optional and belongs in hero/empty-state areas only; never behind dense logs. No heavy shadows.
- Neutral border is decorative; use the strong border or a clearly contrasted fill when a boundary must be perceptible for controls.

## Components
| Component | Appearance and behavior |
|---|---|
| Primary button | Signal Blue fill, Obsidian text, 8px radius, 40–44px height; hover and focus distinct. |
| Secondary button | Dark panel, strong neutral border, Ice label; avoid adding blue to every action. |
| Input | Dark raised surface, visible label, strong boundary, blue focus, explicit validation text. |
| Card | Panel background, 1px neutral border, 12px radius; use section label and direct content. |
| Status | Small dot/icon + text. Healthy muted teal; warning amber; failure coral; running blue; unknown Slate. |
| Trace row | Tool name in mono, state, duration, expandable details only if implemented; preserve execution order. |
| Evidence | Source identifier, observed value, timestamp if available. Link diagnosis claims to evidence. |
| Diagnosis | Separate probable cause, supporting evidence, uncertainty and suggested next steps. No automatic action unless explicitly supported. |
| Logs | Monospace, line wrapping or contained horizontal scroll, severity labels; avoid secrets and PII. |
| Charts | Thin blue line, labeled axes and units; render only when data exists. Never infer values from missing data. |
| Loading | Subtle skeleton for data loading; running text and steps for agent activity. Avoid perpetual decorative motion. |

## State matrix
| State | Presentation |
|---|---|
| Idle | Short instruction and single primary entry point. |
| Running | Show steps actually received; avoid fabricated percentages. |
| Complete | Show diagnosis and provenance, plus timing if known. |
| Partial | Preserve successful evidence; identify failed tools and limitations. |
| No evidence | Explicitly state insufficient evidence; no invented root cause. |
| Error | Explain recoverable action; keep safe retry semantics. |
| Empty logs | Distinguish no records from fetch failure. |

## Interaction and accessibility
Use semantic landmarks and headings, real buttons, visible focus, labels for inputs, status announcements for meaningful asynchronous transitions, and a minimum 44px target for primary touch controls. Support reduced motion. Aim for WCAG AA contrast (4.5:1 normal text, 3:1 large text and relevant UI boundaries). Do not use color alone for severity. Verify actual component combinations, not only token pairs.

## Scope boundary
The reference screen is a visual concept, not a final UI, a backend contract or a required architectural pattern. All metrics, IDs, logs and tool outputs are simulated. Adapt the layout to features the implementation actually supports.
