# SENTINEL — Frontend design brief

Use this kit as the source of truth for visual decisions. The project's purpose is to investigate software incidents through an AI agent using tools and MCP. The UI should look like an engineering workspace, not a marketing website or a generic chatbot.

## Read order
1. `design-system/tokens.json` and `tokens.css` — canonical values.
2. `brand/cover.png` — visual mood and original project cover, **not an architecture specification**.
3. `reference/index.html` and `reference/dashboard-preview.png` — static composition reference. Also inspect `reference/style-guide-preview.png` for component states and palette.
4. `design-system/UI-SPEC.md` — patterns, states, accessibility.
5. `fixtures/investigation.example.json` — illustrative data only, not a backend contract.

## Implementation directives
- Preserve the existing frontend framework, routes and backend contracts. Inspect the repository before coding. Do not introduce dependencies or redesign architecture without permission.
- Use Obsidian canvas, Midnight elevated surfaces, Signal Blue as the single primary accent, Ice text and Slate secondary text. Semantic colors are limited to status indicators. No saturated green, purple, rainbow gradients, glassmorphism or decorative neon.
- Prefer flat surfaces, 1px separators, 12px card radii, restrained use of blue, generous space, typography-led hierarchy and monospaced technical data.
- Space Grotesk for titles, Inter for body, IBM Plex Mono for logs and identifiers. Use system fallbacks if fonts are not configured; do not download fonts implicitly. No font binaries are included.
- Use the provided SVG symbols or the project's existing icon library, consistently with thin 1.5–2px strokes. Use actual data, not decorative charts.
- Desktop: left navigation, main investigation workspace, evidence rail where appropriate. Tablet/mobile: collapse navigation, stack evidence below, allow horizontal scrolling only for technical tables/logs.
- An investigation must clearly differentiate observed facts, hypotheses, and missing evidence. Do not present an AI guess as confirmed root cause. Show tool status and errors. Do not imply real-time streaming, automated remediation or other unimplemented capabilities.
- Make controls keyboard accessible, with visible focus and text labels. Use status labels as well as colors. Respect reduced motion. Keep readable contrast.
- Use the UI language already chosen in the repository. Reference screen uses English for technical portfolio positioning; translate consistently if the product is Portuguese.
- Do not ship fixture values as real telemetry. No hard-coded API calls, invented contracts, fake live status or unsupported actions.

## Acceptance checklist
- [ ] Primary accent, typography and spacing match tokens.
- [ ] Clear hierarchy: investigation summary, execution trace, evidence, diagnosis.
- [ ] Idle, running, partial failure, no evidence, error and complete states are distinguishable.
- [ ] Responsive at 375px, 768px and 1440px.
- [ ] Keyboard navigation and focus are visible; text is readable.
- [ ] Data and actions are wired to actual supported backend features, or explicitly labeled as demo.
- [ ] No extraneous dependencies or changes to domain architecture.
