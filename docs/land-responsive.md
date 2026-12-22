# Land Responsive Behaviour

- Keep `/land` as the entry point and retain every existing child URL.
- Below 1024px, county selection precedes the explorer details. The map opens with Show county map and closes with Hide county map. Turning on subcounty boundaries also opens the map.
- At desktop widths, the map and county details occupy separate columns. The details use document scrolling, not an independently scrolling overlay.
- Map metrics and the legend are outside the map drawing so they cannot cover county boundaries. The legend remains available on phones.
- Narrow phones stack the three county figures and the primary actions. County tabs and Land navigation use bounded grid tracks that allow labels to wrap.
- Comparison submission spans the phone form width. Private checklist status selectors span the available width on phones; risk headings and buttons stack.
- Map and county state survive opening, closing, and resizing. The existing example-data warnings, request validation, error recovery, and privacy boundaries are unchanged.

## Verification

Run `scripts/verify-land-adapt.cjs` with Playwright on NODE_PATH and the web/API development services running. It checks five public pages at 320, 390, 768, 844 (landscape), and 1440 CSS pixels, including emulated touch actions. Captures are written to `artifacts/hardening/2026-09-05-land-adapt` (generated locally, not kept in Git).

Run `scripts/verify-land-hardening.cjs` for mocked comparison, failure, and authenticated private-checklist regressions, and `scripts/verify-land-navigation.cjs` for deep-link and navigation checks. Automated emulation does not replace physical iOS/Android testing.
