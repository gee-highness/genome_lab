# Accessibility audit (desktop demo and website)

Target: WCAG 2.2 AA. This is a first self-audit by the author. It has not been checked with real assistive-technology users; please test and open issues.

## Done
- Every form control has a visible label tied to it; language is set on `<html lang>` and updates when switched.
- Keyboard: all controls are native elements; visible focus ring on the demo; skip link on the website.
- Live regions: results use `aria-live="polite"`.
- Colour is never the only carrier of meaning: the AlphaFold confidence strip has a text legend and a sentence giving the share of residues in each band; the changed residue is stated in text as well as marked.
- The 3D viewer and the strip have text names (`aria-label`). The 3D view has no keyboard alternative beyond the text summary yet.
- Two languages (English, Spanish). Layout works at phone width with no horizontal scroll, in light and dark.
- Text contrast of the demo uses system colours; website tokens were chosen for readable contrast in both themes.

## Known gaps
- Mol* viewer controls are not fully keyboard-accessible.
- Factor names and summaries come from the Rust core in English only.
- Website results (demo output) are not translated.
- The confidence strip colours (blue, light blue, yellow, orange) follow AlphaFold's standard palette and are distinguishable by most colour-vision types, but a pattern or label alternative would help.
- Not tested with screen readers (NVDA, VoiceOver, TalkBack).

## How to help
Test with a screen reader and a keyboard only, then open an issue with the platform, steps and what you heard or could not reach.
