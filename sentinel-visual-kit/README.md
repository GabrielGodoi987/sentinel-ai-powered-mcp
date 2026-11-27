# Sentinel — Visual Kit

A portable design asset kit aligned with Gabriel Godoi's Dark Technical identity. Designed to give a frontend coding agent a concrete visual direction without prescribing the project's architecture.

## Start here
- Open `reference/index.html` in a browser for a local, dependency-free static UI reference.
- `reference/dashboard-preview.png` and `reference/mobile-preview.png`: rendered visual references.
- `reference/style-guide.html` and `reference/style-guide-preview.png`: palette, typography, control samples and investigation states.
- `design-system/AGENT-BRIEF.md`: paste into an agent's context or direct it to read this file.
- `design-system/UI-SPEC.md`: component rules and state matrix.
- `design-system/tokens.json` / `tokens.css`: canonical design tokens, ready to adapt to your stack.
- `brand/`: original GitHub cover, standalone vector logo, wordmark and favicon.
- `icons/`: SVG interface icons, usable individually.
- `backgrounds/`: subtle SVG patterns.
- `fixtures/`: simulated data for design and development, not a contract.

## Suggested repository placement
Copy this folder to `assets/sentinel-visual-kit/`. Copy selected runtime SVGs and CSS into the locations your frontend framework actually serves; avoid bundling the entire reference kit in production.

Suggested agent instruction:
> Read assets/sentinel-visual-kit/design-system/AGENT-BRIEF.md, then inspect the design tokens and reference screenshots. Follow the visual specification while preserving the existing project architecture and API contracts. Implement only real capabilities; label simulated data clearly.

## README cover
If you keep the kit at the suggested path:

```markdown
![Sentinel — AI-Powered Incident Investigator](assets/sentinel-visual-kit/brand/cover.png)
```

## Notes
The HTML reference is a static design sample, not a production frontend. Fonts are named but not bundled; the preview uses installed fallbacks when necessary. The logo vectors are new simplified artwork inspired by the cover. Technical values and screens are mock examples. The palette adds muted status colors and supporting surfaces to the original five brand colors. The architecture is intentionally left to the project's author.
